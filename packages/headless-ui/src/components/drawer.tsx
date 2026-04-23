import * as Kiru from "kiru"
import { createContext } from "../utils"

interface DrawerRootContextType {
  attrs: {
    "data-swiping": Kiru.Signal<"" | undefined>
  }
}

const [DrawerRootContext, useDrawerRoot] =
  createContext<DrawerRootContextType>("DrawerRootContext")

let open = Kiru.signal(true)

interface DrawerRootProps {
  children?: JSX.Children
}

interface DrawerRoot {
  (props: DrawerRootProps): (props: DrawerRootProps) => JSX.Element
}

const DrawerRoot: DrawerRoot = () => {
  let containerRef = Kiru.ref<HTMLDivElement>(null)
  let ctx: DrawerRootContextType = {
    attrs: {
      "data-swiping": Kiru.signal(undefined),
    },
  }

  window.addEventListener("pointerdown", (e) => {
    const container = containerRef.current
    if (
      container &&
      !container.contains(e.target as Node) &&
      !e.defaultPrevented
    ) {
      open.value = false
    }
  })

  function onpointerdown(e: globalThis.Kiru.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget !== e.target) return
    e.preventDefault()

    const direction = "y"

    const initial = e[direction]
    let last = initial

    function onpointermove(e: PointerEvent) {
      // const d = e[direction] - last
      last = e[direction]
      const movement =
        Math.max(e[direction] - initial, 0) +
        Math.min(e[direction] - initial, 0) / 20
      containerRef.current!.style.setProperty("--translate-y", `${movement}px`)
      ctx.attrs["data-swiping"].value = ""
    }

    function onpointerup(_e: PointerEvent) {
      containerRef.current!.style.removeProperty("--translate-y")
      ctx.attrs["data-swiping"].value = undefined
      window.removeEventListener("pointerup", onpointerup)
      window.removeEventListener("pointermove", onpointermove)
    }

    window.addEventListener("pointerup", onpointerup)
    window.addEventListener("pointermove", onpointermove)
  }

  return ({ children }) => (
    <>
      <DrawerRootContext value={ctx}>
        {children}
        <Kiru.Show when={open}>
          <Kiru.Portal container={document.body}>
            <div
              ref={containerRef}
              onpointerdown={onpointerdown}
              className="drawer-container"
              style="width: 100%; height: 300px; background-color: red; position: fixed; bottom: 0px;"
              {...ctx}
            >
              <p style="width: fit-content;">content</p>
            </div>
          </Kiru.Portal>
        </Kiru.Show>
      </DrawerRootContext>
    </>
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
        open.value = true
      }}
      {...ctx.attrs}
    >
      {children}
    </button>
  )
}

interface DrawerViewportProps {
  children?: JSX.Children
}

interface DrawerViewport {
  (props: DrawerViewportProps): (props: DrawerViewportProps) => JSX.Element
}

const DrawerViewport: DrawerViewport = () => {
  const ctx = useDrawerRoot()
  return ({ children }) => <div {...ctx.attrs}>{children}</div>
}

export const Drawer = { Root: DrawerRoot, Trigger: DrawerTrigger }
