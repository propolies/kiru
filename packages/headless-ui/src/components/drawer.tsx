import * as Kiru from "kiru"
import { createContext, createRefProxy } from "../utils"

type SwipeDirection = "up" | "down" | "left" | "right"

const swipeDirectionMap = {
  up: {
    axis: "y",
    sign: -1,
  },
  down: {
    axis: "y",
    sign: 1,
  },
  left: {
    axis: "x",
    sign: -1,
  },
  right: {
    axis: "x",
    sign: 1,
  },
} as const

function getSwipeTranslation(delta: number, swipeDirection: SwipeDirection) {
  switch (swipeDirection) {
    case "left":
    case "up": {
      const movement = Math.min(delta, 0)
      const excess = Math.max(delta, 0) / 50
      return movement + excess
    }
    case "right":
    case "down": {
      const movement = Math.max(delta, 0)
      const excess = Math.min(delta, 0) / 50
      return movement + excess
    }
  }
}

/**
 * @returns whether or not the drawer should close
 */
function handleSwipeRelease(
  e: PointerEvent,
  delta: number,
  events: { offset: number; time: number }[],
  element: HTMLElement,
  swipeDirection: SwipeDirection
): boolean {
  const sign = swipeDirectionMap[swipeDirection].sign
  const axis = swipeDirectionMap[swipeDirection].axis

  // Slow Release
  const offset = axis == "x" ? "offsetWidth" : "offsetHeight"
  if (sign * delta > element[offset] / 2) return true

  // Quick Release
  if (!e.target || !element.contains(e.target as Node)) return false

  const now = performance.now()
  events = events.filter((event) => event.time > now - 50)
  const start = events[0]?.offset
  const end = events.at(-1)?.offset
  if (!start || !end) return false

  return sign * (start - end + 40) < 0
}

interface DrawerRootContextType {
  attrs: {
    "data-swiping": Kiru.Signal<"" | undefined>
    "data-state": Kiru.Signal<"open" | "closed">
  }
  swipeDirection: SwipeDirection
}

const [DrawerRootContext, useDrawerRoot] =
  createContext<DrawerRootContextType>("DrawerRootContext")

interface DrawerRootProps {
  children?: JSX.Children
  swipeDirection: SwipeDirection
}

interface DrawerRoot {
  (props: DrawerRootProps): (props: DrawerRootProps) => JSX.Element
}

const DrawerRoot: DrawerRoot = () => {
  const $ = Kiru.setup<DrawerRootProps>()
  let ctx: DrawerRootContextType = {
    attrs: {
      "data-swiping": Kiru.signal(undefined),
      "data-state": Kiru.signal("closed"),
    },
    swipeDirection: $.props.swipeDirection,
  }

  return ({ children }) => (
    <DrawerRootContext value={ctx}>{children}</DrawerRootContext>
  )
}

interface DrawerTriggerProps {
  children?: JSX.Children
}

interface DrawerTrigger {
  (props: DrawerTriggerProps): (props: DrawerTriggerProps) => JSX.Element
}

const DrawerTrigger: DrawerTrigger = () => {
  const ctx = useDrawerRoot()
  return ({ children }) => (
    <button
      onclick={() => {
        ctx.attrs["data-state"].value = "open"
      }}
      {...ctx.attrs}
    >
      {children}
    </button>
  )
}

interface DrawerPopupProps extends Kiru.ElementProps<"div"> {}

interface DrawerPopup {
  (props: DrawerPopupProps): (props: DrawerPopupProps) => JSX.Element
}

const DrawerPopup: DrawerPopup = () => {
  const ctx = useDrawerRoot()
  const $ = Kiru.setup<DrawerPopupProps>()

  const containerRef = createRefProxy<HTMLDivElement | null>()

  window.addEventListener("pointerdown", (e) => {
    const container = containerRef.current
    if (
      container &&
      !container.contains(e.target as Node) &&
      !e.defaultPrevented
    ) {
      ctx.attrs["data-state"].value = "closed"
    }
  })

  function onpointerdown(e: globalThis.Kiru.PointerEvent<HTMLDivElement>) {
    $.props.onpointerdown?.(e)
    if (e.defaultPrevented) return

    if (e.currentTarget !== e.target) return
    e.preventDefault()

    ctx.attrs["data-swiping"].value = ""

    const axis = swipeDirectionMap[ctx.swipeDirection].axis

    const initial = e[axis]
    let events: { offset: number; time: number }[] = []

    function onpointermove(e: PointerEvent) {
      events.push({
        offset: e[axis],
        time: performance.now(),
      })
      if (events.length > 500) events.shift()

      const translate = getSwipeTranslation(
        e[axis] - initial,
        ctx.swipeDirection
      )
      containerRef.current!.style.setProperty(`--translate`, `${translate}px`)
    }

    function onpointerup(e: PointerEvent) {
      const shouldClose = handleSwipeRelease(
        e,
        e[axis] - initial,
        events,
        containerRef.current!,
        ctx.swipeDirection
      )

      ctx.attrs["data-state"].value = shouldClose ? "closed" : "open"

      containerRef.current!.style.removeProperty("--translate")
      ctx.attrs["data-swiping"].value = undefined
      window.removeEventListener("pointerup", onpointerup)
      window.removeEventListener("pointermove", onpointermove)
    }

    window.addEventListener("pointerup", onpointerup)
    window.addEventListener("pointermove", onpointermove)
  }

  return ({ children, ...props }) => (
    <Kiru.Show when={true}>
      <div
        ref={containerRef}
        {...props}
        onpointerdown={onpointerdown}
        {...ctx.attrs}
      >
        {children}
      </div>
    </Kiru.Show>
  )
}

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Popup: DrawerPopup,
}
