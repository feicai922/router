<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowRight, CopyDocument, Edit, Link, Plus, Refresh, Setting, Delete } from '@element-plus/icons-vue'
import { isFirebaseConfigured, fetchConfig, subscribeConfig, saveConfig, googleLogin, watchAuth, logout } from './firebase'
import { buildUrl } from './config'
import SiteCard from './components/SiteCard.vue'
import { probeService } from './serviceHealth'

const config = reactive({ ip: '', items: [] })
const loading = ref(true)
const loadError = ref('')
const currentUser = ref(null)
const unsubConfig = ref(null)
const settingsVisible = ref(false)
const saving = ref(false)
const draft = reactive({ ip: '', items: [] })
const itemDialogVisible = ref(false)
const editingIndex = ref(-1)
const itemForm = reactive({ name: '', port: '', path: '' })
const serviceCount = computed(() => config.items.length)
const serviceStatuses = ref({})

function applyConfig(data) {
  config.ip = (data && data.ip) || ''
  config.items = Array.isArray(data && data.items) ? data.items : []
  refreshHealth()
}

function fullUrl(item) { return config.ip ? buildUrl(config.ip, item) : '' }

async function refreshHealth() {
  const items = [...config.items]
  serviceStatuses.value = Object.fromEntries(items.map((item) => [item.id, 'pending']))
  const results = await Promise.all(items.map(async (item) => [item.id, await probeService(fullUrl(item))]))
  serviceStatuses.value = Object.fromEntries(results)
}

async function loadConfig() {
  if (!isFirebaseConfigured) { loading.value = false; return }
  loading.value = true
  loadError.value = ''
  try { applyConfig(await fetchConfig()) } catch (error) { loadError.value = error.message || '加载失败' } finally { loading.value = false }
}

function open(item) { const url = fullUrl(item); if (url) window.open(url, '_blank') }
function openSettings() { draft.ip = config.ip; draft.items = JSON.parse(JSON.stringify(config.items)); settingsVisible.value = true }

async function handleLogin() {
  try { await googleLogin(); ElMessage.success('登录成功') } catch (error) { ElMessage.error(`登录失败：${error.message || ''}`) }
}
function handleLogout() { logout().catch(() => {}) }
async function copyUid() {
  if (!currentUser.value) return
  try { await navigator.clipboard.writeText(currentUser.value.uid); ElMessage.success('UID 已复制') } catch { ElMessage.info(currentUser.value.uid) }
}
function addItem() { editingIndex.value = -1; itemForm.name = ''; itemForm.port = ''; itemForm.path = ''; itemDialogVisible.value = true }
function editItem(index) {
  editingIndex.value = index
  const item = draft.items[index]
  itemForm.name = item.name
  itemForm.port = String(item.port)
  itemForm.path = item.path || ''
  itemDialogVisible.value = true
}
function removeItem(index) {
  ElMessageBox.confirm(`确定删除「${draft.items[index].name}」吗？`, '删除确认', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' })
    .then(() => { draft.items.splice(index, 1); ElMessage.success('已删除') }).catch(() => {})
}
function confirmItem() {
  if (!itemForm.name.trim()) return ElMessage.warning('请填写站点名称')
  if (!/^\d{1,5}$/.test(itemForm.port) || +itemForm.port < 1 || +itemForm.port > 65535) return ElMessage.warning('端口需为 1–65535 的数字')
  const item = { id: editingIndex.value >= 0 ? draft.items[editingIndex.value].id : `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, name: itemForm.name.trim(), port: itemForm.port.trim(), path: itemForm.path.trim() }
  if (editingIndex.value >= 0) draft.items[editingIndex.value] = item
  else draft.items.push(item)
  itemDialogVisible.value = false
}
async function saveAll() {
  if (!isFirebaseConfigured) return ElMessage.warning('请先在 src/firebase.js 填入 Firebase 配置')
  if (!currentUser.value) return ElMessage.warning('请先登录管理员账号')
  if (!draft.ip.trim() && draft.items.length === 0) return ElMessage.warning('请至少填写 IP 或一个站点')
  if (draft.items.length > 0 && !draft.ip.trim()) return ElMessage.warning('请填写服务器 IP')
  saving.value = true
  try { await saveConfig({ ip: draft.ip.trim(), items: draft.items }); settingsVisible.value = false; ElMessage.success('保存成功，所有访客已实时更新') } catch (error) { ElMessage.error(`保存失败：${error.message || ''}`) } finally { saving.value = false }
}
onMounted(() => {
  if (isFirebaseConfigured) { unsubConfig.value = subscribeConfig(applyConfig); watchAuth((user) => { currentUser.value = user }) }
  loading.value = false
})
onBeforeUnmount(() => { if (unsubConfig.value) unsubConfig.value() })
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#main-content" aria-label="站点导航首页"><span class="brand-mark"><el-icon><Link /></el-icon></span><span>服务导航</span></a>
      <div class="topbar-actions">
        <el-button text @click="loadConfig"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
        <el-button class="manage-button" @click="openSettings"><el-icon><Setting /></el-icon><span>管理服务</span></el-button>
      </div>
    </header>

    <main id="main-content" class="main-content">
      <section class="workspace-hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow">PRIVATE NETWORK / SERVICE DIRECTORY</p>
          <h1 id="page-title">你的服务，<br /><em>一处直达。</em></h1>
          <p class="hero-description">把常用服务整理在同一个入口，打开、访问、开始工作。</p>
          <div class="server-address" :class="{ 'is-empty': !config.ip }"><span class="status-dot"></span><span>服务器地址</span><code>{{ config.ip || '尚未配置' }}</code></div>
        </div>
        <aside class="hero-overview" aria-label="服务概览">
          <span class="overview-label">当前可用服务</span>
          <strong>{{ serviceCount < 10 ? `0${serviceCount}` : serviceCount }}</strong>
          <span class="overview-caption">{{ serviceCount ? '选择一个服务，即刻进入。' : '添加第一个服务，开始使用。' }}</span>
          <el-icon class="overview-arrow"><ArrowRight /></el-icon>
        </aside>
      </section>

      <section class="services-section" aria-labelledby="services-title">
        <div class="section-heading"><div><p class="eyebrow">SERVICES</p><h2 id="services-title">服务列表</h2></div><span v-if="config.items.length" class="service-total">共 {{ serviceCount }} 项</span></div>
        <section v-if="!isFirebaseConfigured" class="state-panel"><el-empty description="站点尚未接入 Firebase"><el-button type="primary" @click="openSettings">前往配置</el-button></el-empty></section>
        <section v-else-if="loading" class="skeleton-wrap"><el-skeleton :rows="0" animated><template #template><el-row :gutter="16"><el-col v-for="i in 6" :key="i" :xs="24" :sm="12" :lg="8"><el-skeleton-item variant="rect" class="skeleton-card" /></el-col></el-row></template></el-skeleton></section>
        <section v-else-if="loadError" class="state-panel"><el-result icon="error" title="加载失败" :sub-title="loadError"><template #extra><el-button @click="loadConfig">重试</el-button><el-button type="primary" @click="openSettings">前往设置</el-button></template></el-result></section>
        <section v-else-if="config.items.length" class="service-grid"><SiteCard v-for="item in config.items" :key="item.id" :item="item" :url="fullUrl(item)" :status="serviceStatuses[item.id] || 'pending'" @open="open(item)" /></section>
        <section v-else class="state-panel"><el-empty description="还没有配置任何服务"><el-button type="primary" @click="openSettings">添加服务</el-button></el-empty></section>
      </section>
    </main>
    <footer class="footer"><span>Service directory</span><span class="footer-dot"></span><span>Firebase powered</span></footer>

    <el-dialog v-model="settingsVisible" title="服务管理" width="720px" align-center destroy-on-close>
      <div class="dialog-section-title">账户与连接</div>
      <el-alert v-if="!isFirebaseConfigured" type="warning" title="尚未配置 Firebase：请在 src/firebase.js 填入项目的 firebaseConfig 后重新部署。" show-icon :closable="false" />
      <template v-else><div class="conn-row"><span class="conn-status">登录状态：<el-tag v-if="currentUser" type="success" size="small">{{ currentUser.email || currentUser.displayName || '已登录' }}</el-tag><el-tag v-else type="info" size="small">未登录</el-tag></span><el-button v-if="!currentUser" type="primary" size="small" @click="handleLogin">Google 登录</el-button><el-button v-else text size="small" type="danger" @click="handleLogout">退出</el-button></div><div v-if="currentUser" class="uid-tip"><span>管理员 UID</span><code>{{ currentUser.uid }}</code><el-button text type="primary" size="small" @click="copyUid"><el-icon><CopyDocument /></el-icon>复制</el-button><p>将 UID 填入 Firestore 规则中的 request.auth.uid，才可保存站点。</p></div></template>
      <el-divider />
      <div class="dialog-section-title">服务器</div><el-form label-width="100px"><el-form-item label="IP 地址"><el-input v-model="draft.ip" placeholder="例如 192.168.1.100" clearable /></el-form-item></el-form>
      <el-divider />
      <div class="dialog-title-row"><span class="dialog-section-title">服务列表</span><el-button type="primary" plain size="small" @click="addItem"><el-icon><Plus /></el-icon>添加服务</el-button></div>
      <el-table :data="draft.items" empty-text="暂无服务"><el-table-column prop="name" label="名称" min-width="140" /><el-table-column prop="port" label="端口" width="90" /><el-table-column label="路径" min-width="120"><template #default="{ row }">{{ row.path || '/' }}</template></el-table-column><el-table-column label="操作" width="110" align="right"><template #default="{ $index }"><el-button text type="primary" @click="editItem($index)"><el-icon><Edit /></el-icon></el-button><el-button text type="danger" @click="removeItem($index)"><el-icon><Delete /></el-icon></el-button></template></el-table-column></el-table>
      <template #footer><el-button @click="settingsVisible = false">取消</el-button><el-button type="primary" :loading="saving" @click="saveAll">保存并发布</el-button></template>
    </el-dialog>
    <el-dialog v-model="itemDialogVisible" :title="editingIndex >= 0 ? '编辑服务' : '添加服务'" width="440px" align-center><el-form label-width="70px"><el-form-item label="名称" required><el-input v-model="itemForm.name" placeholder="例如：个人博客" /></el-form-item><el-form-item label="端口" required><el-input v-model="itemForm.port" placeholder="例如：8080" /></el-form-item><el-form-item label="路径"><el-input v-model="itemForm.path" placeholder="可选，例如 /admin" /></el-form-item></el-form><template #footer><el-button @click="itemDialogVisible = false">取消</el-button><el-button type="primary" @click="confirmItem">确定</el-button></template></el-dialog>
  </div>
</template>
