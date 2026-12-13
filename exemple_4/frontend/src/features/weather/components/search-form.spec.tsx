import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import SearchForm from "./search-form";

describe("SearchForm", () => {
  afterEach(cleanup);

  it("submits the trimmed city", async () => {
    const onSearch = vi.fn();
    render(<SearchForm suggestedCity="" isLoading={false} onSearch={onSearch} />);

    await userEvent.type(screen.getByLabelText("Cidade"), "  Recife {Enter}");

    expect(onSearch).toHaveBeenCalledWith("Recife");
  });

  it("ignores an empty city", async () => {
    const onSearch = vi.fn();
    render(<SearchForm suggestedCity="" isLoading={false} onSearch={onSearch} />);

    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it("prefills the suggested city", () => {
    render(<SearchForm suggestedCity="Olinda" isLoading={false} onSearch={vi.fn()} />);

    expect(screen.getByLabelText<HTMLInputElement>("Cidade").value).toBe("Olinda");
  });
});
