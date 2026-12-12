---
name: vue
description: Vue 3 Composition API、script setup 宏、响应式系统及内置组件。编写 Vue SFC、defineProps/defineEmits/defineModel、侦听器或使用 Transition/Teleport/Suspense/KeepAlive 时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.9.25"
  source: 生成自 https://github.com/vuejs/docs，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

# Vue

> 基于 Vue 3.5，生成于 2026-09-25。始终使用 Composition API，并采用 `<script setup lang="ts">`.

## 偏好

- 优先使用 TypeScript，而非 JavaScript
- 优先使用 `<script setup lang="ts">`，而非 `<script>`
- 出于性能考虑，无需深层响应式时优先使用 `shallowRef` 而非 `ref`
- 始终优先使用 Composition API，而非 Options API
- 不建议使用响应式 Props 解构

## 核心

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Script Setup 与宏 | `<script setup>`, defineProps, defineEmits, defineModel, defineExpose, defineOptions, defineSlots、 通用软件 | [脚本设置宏](references/script-setup-macros.md) |
| 响应式与生命周期 | ref, shallowRef, computed, watch, watchEffect, effectScope, 生命周期钩子、组合式函数 | [核心- 新图像](references/core-new-apis.md) |

## 功能

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 内置组件与指令 | Transition, Teleport, Suspense, KeepAlive, v-memo, 自定义指令 | [高级标牌](references/advanced-patterns.md) |

## 快速参考

### 组件模板

```vue
<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps<{
  title: string
  count?: number
}>()

const emit = defineEmits<{
  update: [value: string]
}>()

const model = defineModel<string>()

const doubled = computed(() => (props.count ?? 0) * 2)

watch(() => props.title, (newVal) => {
  console.log('Title changed:', newVal)
})

onMounted(() => {
  console.log('Component mounted')
})
</script>

<template>
  <div>{{ title }} - {{ doubled }}</div>
</template>
```

### 主要导入项

```ts
// 响应式
import { ref, shallowRef, computed, reactive, readonly, toRef, toRefs, toValue } from 'vue'

// 侦听器
import { watch, watchEffect, watchPostEffect, onWatcherCleanup } from 'vue'

// 生命周期
import { onMounted, onUpdated, onUnmounted, onBeforeMount, onBeforeUpdate, onBeforeUnmount } from 'vue'

// 工具函数
import { nextTick, defineComponent, defineAsyncComponent } from 'vue'
```
