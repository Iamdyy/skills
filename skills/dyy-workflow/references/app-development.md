---
name: app-development
description: "Vue/Nuxt/UnoCSS 应用程序常规。在构建网络应用程序时,在Vite和Nuxt之间选择,或写 Vue 组件。"
---

<a id="app-development"></a>

# App 开发

<a id="framework-selection"></a>

## 框架选择

| 使用大小写 | Choice |
|----------|--------|
| SPA,仅限客户使用,图书馆游乐场 | 阴性+阴性 |
| SSR, SSG, SEO- 关键,基于文件的路由, API 路线 | Nuxt |

<a id="nuxt-conventions"></a>

## 《努克特公约》

<a id="disable-auto-imports-new-projects"></a>

### 禁用自动进口( 新项目)

直接进口比自动进口更可取,因此每个符号都可以追踪。对于新的 Nuxt 项目,关闭自动进口的应用程序侧(Nuxt)和服务器侧(Nitro) `nuxt.config.ts`:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  imports: {
    autoImport: false, // disable composable/util auto-imports
  },
  components: {
    dirs: [], // disable component auto-imports
  },
  nitro: {
    imports: false, // disable server-side (Nitro) auto-imports
  },
})
```

框架帮助者通过 `#imports` 异名——明确输入:

```ts
import { computed, ref } from '#imports'
```

| Option | Effect |
|--------|--------|
| `imports.autoImport: false` | 停止自动进口 `~/composables` 财务报告和财务报告 `~/utils` (和框架 API 类 `ref`) |
| `components.dirs: []` | 停止自动进口组件 `~/components` |
| `nitro.imports: false` | 停止服务器中的自动导入( O)`server/utils`等) (中文(简体). |

> 独立的 Nitro 工程已默认为 `imports: false` ——离开服务器自动进口,而不是允许它们.

<a id="path-aliases"></a>

### 路径异名

纳克斯特的内置化名(`~/`, `@/`, `#imports`)已经配置,所以它们可以使用。不要为新代码添加自定义路径的别名——更喜欢相对的导入。

<a id="vue-conventions"></a>

## 公约

| Convention | Preference |
|------------|------------|
| 脚本语法 | Always `<script setup lang="ts">` |
| State | Prefer `shallowRef()` 结束 `ref()` |
| Objects | Use `ref()`时,避免 `reactive()` |
| Styling | UnoCSS |
| Utilities | VueUse |

<a id="props-and-emits"></a>

### 道具和药剂

```vue
<script setup lang="ts">
interface Props {
  title: string
  count?: number
}

interface Emits {
  (e: 'update', value: number): void
  (e: 'close'): void
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
})

const emit = defineEmits<Emits>()
</script>
```

<a id="storybook-for-components"></a>

### 组件故事集

为组件开发设置故事本。 将每个状态作为故事表达, 保持组件无副作用, 并且可以预测其状态 。

运行故事测试 CI. 偏爱维特人加通(`@storybook/addon-vitest`)所以故事是作为现有的部分运行的. `vitest` 运行(参见 [设置](setting-up.md)).
