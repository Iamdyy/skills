---
name: composables-in-stores
description: "使用 Pinia 商店中的 Vue 可堆肥"
---

<a id="composables-in-stores"></a>

# 存储中的可构成物

Pinia商店可以杠杆Vue composables用于可重复使用的状态逻辑.

<a id="option-stores"></a>

## 选项存储

调用可调用 `state` ,但只有那些返回的可写入文件 :

```ts
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: useLocalStorage('pinia/auth/login', 'bob'),
  }),
})
```

**Works:** 返回的可编曲 `ref()`:
- `useLocalStorage`
- `useAsyncState`

**无法在选项存储中工作 :**
- 显示函数的可编译器
- 显示只读数据的可编译器

<a id="setup-stores"></a>

## 设置存储

更灵活 - 几乎可以使用任何可堆肥的:

```ts
import { defineStore } from 'pinia'
import { useMediaControls } from '@vueuse/core'
import { ref } from 'vue'

export const useVideoPlayer = defineStore('video', () => {
  const videoElement = ref<HTMLVideoElement>()
  const src = ref('/data/video.mp4')
  const { playing, volume, currentTime, togglePictureInPicture } =
    useMediaControls(videoElement, { src })

  function loadVideo(element: HTMLVideoElement, newSrc: string) {
    videoElement.value = element
    src.value = newSrc
  }

  return {
    src,
    playing,
    volume,
    currentTime,
    loadVideo,
    togglePictureInPicture,
  }
})
```

**Note:** 别回无序的 DOM 裁判像 `videoElement` - 他们是内部执行的细节。

<a id="ssr-considerations"></a>

## SSR 注意事项

<a id="option-stores-with-hydrate"></a>

### 带有水合物的可选存储器( )

Define a `hydrate()` 处理客户端水合的函数 :

```ts
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: useLocalStorage('pinia/auth/login', 'bob'),
  }),

  hydrate(state, initialState) {
    // Ignore server state, read from browser
    state.user = useLocalStorage('pinia/auth/login', 'bob')
  },
})
```

<a id="setup-stores-with-skiphydrate"></a>

### 设置存储器 skipHydrate()

标记不能从服务器中水合的状态 :

```ts
import { defineStore, skipHydrate } from 'pinia'
import { useEyeDropper, useLocalStorage } from '@vueuse/core'

export const useColorStore = defineStore('colors', () => {
  const { isSupported, open, sRGBHex } = useEyeDropper()
  const lastColor = useLocalStorage('lastColor', sRGBHex)

  return {
    // Skip hydration for client-only state
    lastColor: skipHydrate(lastColor),
    open,       // Function - no hydration needed
    isSupported, // Boolean - not reactive
  }
})
```

`skipHydrate()` 仅适用于状态属性(refs),而非函数或非反应值.

<!--
来源参考：
- https://pinia.vuejs.org/cookbook/composables.html
-->
