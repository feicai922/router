<script setup>
import { computed } from 'vue'
import { TopRight } from '@element-plus/icons-vue'

const props = defineProps({
  item: { type: Object, required: true },
  url: { type: String, default: '' },
  status: { type: String, default: 'pending' },
})
const emit = defineEmits(['open'])
const statusText = computed(() => ({ online: '运行正常', offline: '暂时不可达', pending: '正在检测' }[props.status] || '正在检测'))
function activate() { emit('open') }
function onKeydown(event) { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate() } }
</script>

<template>
  <article class="site-card" :class="`status-${status}`" tabindex="0" role="link" :aria-label="`打开 ${item.name}`" @click="activate" @keydown="onKeydown">
    <div class="traffic-light" :aria-label="statusText" role="status">
      <span class="light red" :class="{ active: status === 'offline' }"></span>
      <span class="light yellow" :class="{ active: status === 'pending' }"></span>
      <span class="light green" :class="{ active: status === 'online' }"></span>
    </div>
    <div class="service-identity"><p class="service-kicker">SERVICE</p><h3>{{ item.name }}</h3><span class="status-text">{{ statusText }}</span></div>
    <div class="address-block"><span>访问地址</span><code>{{ url || '等待服务器地址' }}</code></div>
    <div class="port-block"><span>PORT</span><strong>{{ item.port }}</strong></div>
    <button class="open-service" type="button" tabindex="-1" aria-hidden="true"><span>进入服务</span><el-icon><TopRight /></el-icon></button>
  </article>
</template>

<style scoped>
.site-card { position:relative; display:grid; grid-template-columns:54px minmax(180px,1fr) minmax(235px,1.4fr) 80px auto; gap:22px; align-items:center; min-height:112px; padding:18px 22px 18px 16px; overflow:hidden; background:#fff; border:1px solid #e3e7ee; border-radius:16px; cursor:pointer; transition:transform .2s ease, border-color .2s ease, box-shadow .2s ease; }.site-card::before { position:absolute; inset:0 auto 0 0; width:4px; background:#cbd5e1; content:""; }.site-card.status-online::before { background:#21a366; }.site-card.status-offline::before { background:#dc4c52; }.site-card.status-pending::before { background:#dda120; }.site-card:hover { transform:translateY(-3px); border-color:#9ebdf2; box-shadow:0 16px 34px rgba(35,61,105,.12); }.site-card:focus-visible { outline:3px solid rgba(37,99,235,.28); outline-offset:3px; }.traffic-light { display:flex; flex-direction:column; justify-content:center; align-items:center; gap:5px; width:35px; height:72px; border:1px solid #d9e0ea; border-radius:12px; background:#f8fafc; }.light { width:10px; height:10px; border-radius:50%; background:#d9dee7; }.light.active.red { background:#e5484d; box-shadow:0 0 0 4px #fdebec; }.light.active.yellow { background:#e8a317; box-shadow:0 0 0 4px #fff5d7; }.light.active.green { background:#21a366; box-shadow:0 0 0 4px #e4f7eb; }.service-identity { min-width:0; }.service-kicker, .address-block > span, .port-block > span { display:block; margin:0 0 7px; color:#98a2b3; font-size:10px; font-weight:750; letter-spacing:.11em; }.service-identity h3 { overflow:hidden; margin:0 0 7px; color:#152235; font-size:18px; line-height:1.2; letter-spacing:-.025em; text-overflow:ellipsis; white-space:nowrap; }.status-text { display:inline-flex; align-items:center; padding:4px 7px; color:#5c6b80; border:1px solid #e6eaf0; border-radius:5px; background:#fafbfc; font-size:11px; }.address-block { min-width:0; padding-left:22px; border-left:1px solid #edf0f3; }.address-block code { display:block; overflow:hidden; color:#475467; font:12px ui-monospace, SFMono-Regular, Consolas, monospace; text-overflow:ellipsis; white-space:nowrap; }.port-block { padding-left:4px; }.port-block strong { color:#344054; font:650 16px ui-monospace, SFMono-Regular, Consolas, monospace; }.open-service { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-width:96px; padding:10px 12px; color:#fff; border:1px solid #2563eb; border-radius:9px; background:#2563eb; font:650 12px inherit; box-shadow:0 4px 8px rgba(37,99,235,.17); pointer-events:none; }.open-service .el-icon { font-size:14px; }.site-card:hover .open-service { background:#1d4ed8; border-color:#1d4ed8; } @media (max-width:760px) { .site-card { grid-template-columns:48px minmax(0,1fr) auto; gap:14px; padding:16px; }.traffic-light { grid-row:1 / span 2; }.service-identity { grid-column:2; }.open-service { grid-column:3; grid-row:1; min-width:auto; }.open-service span { display:none; }.address-block { grid-column:2 / -1; grid-row:2; padding:12px 0 0; border-top:1px solid #edf0f3; border-left:0; }.port-block { display:none; } }
</style>
