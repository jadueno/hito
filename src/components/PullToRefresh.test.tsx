import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PullToRefresh } from "./PullToRefresh";

const drag = (to: number) => {
  fireEvent.touchStart(window, { touches: [{ clientY: 0 }] });
  fireEvent.touchMove(window, { touches: [{ clientY: to }] });
};

describe("PullToRefresh", () => {
  it("al tirar lo bastante desde arriba y soltar, recarga", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    render(<PullToRefresh onRefresh={onRefresh} />);
    drag(200);
    expect(screen.getByRole("status")).toHaveAccessibleName("Suelta para recargar");
    await act(async () => {
      fireEvent.touchEnd(window);
    });
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("un tirón corto no recarga", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    render(<PullToRefresh onRefresh={onRefresh} />);
    drag(60);
    await act(async () => {
      fireEvent.touchEnd(window);
    });
    expect(onRefresh).not.toHaveBeenCalled();
  });
});
