import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@mlbb/ui/components/sidebar";

describe("AppSidebar", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("hides text labels and header copy when the sidebar is collapsed", () => {
    act(() => {
      root.render(
        <SidebarProvider defaultOpen={false}>
          <AppSidebar />
        </SidebarProvider>
      );
    });

    expect(container.innerHTML).toContain("group-data-[collapsible=icon]:hidden");
    expect(container.innerHTML).toContain("group-data-[collapsible=icon]:justify-center");
  });
});
