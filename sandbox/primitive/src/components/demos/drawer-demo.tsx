import { Drawer } from "@kirujs/headless-ui"
import * as Kiru from "kiru"

export const DrawerDemo = () => {
  return () => (
    <>
      <Drawer.Root swipeDirection="down">
        <Drawer.Trigger>HIT ME</Drawer.Trigger>
        <Kiru.Portal container={document.body}>
          <Drawer.Popup
            className="drawer-container"
            style="width: 100%; height: 300px; background-color: red; position: fixed; bottom: 0px;"
          >
            <p style="width: fit-content;">content</p>
          </Drawer.Popup>
        </Kiru.Portal>
      </Drawer.Root>
      <Drawer.Root swipeDirection="up">
        <Drawer.Trigger>HIT ME UPWARDS</Drawer.Trigger>
        <Kiru.Portal container={document.body}>
          <Drawer.Popup
            className="drawer-container-up"
            style="width: 100%; height: 300px; background-color: red; position: fixed; top: 0px;"
          >
            <p style="width: fit-content;">content</p>
          </Drawer.Popup>
        </Kiru.Portal>
      </Drawer.Root>
      <Drawer.Root swipeDirection="left">
        <Drawer.Trigger>HIT ME LEFT</Drawer.Trigger>
        <Kiru.Portal container={document.body}>
          <Drawer.Popup
            className="drawer-container-left"
            style="width: 250px; height: 100%; background-color: red; position: fixed; left: 0px; top: 0px;"
          >
            <p style="width: fit-content;">content</p>
          </Drawer.Popup>
        </Kiru.Portal>
      </Drawer.Root>
      <Drawer.Root swipeDirection="right">
        <Drawer.Trigger>HIT ME RIGHT</Drawer.Trigger>
        <Kiru.Portal container={document.body}>
          <Drawer.Popup
            className="drawer-container-right"
            style="width: 250px; height: 100%; background-color: red; position: fixed; right: 0px; top: 0px;"
          >
            <p style="width: fit-content;">content</p>
          </Drawer.Popup>
        </Kiru.Portal>
      </Drawer.Root>
    </>
  )
}
