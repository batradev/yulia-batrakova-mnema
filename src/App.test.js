import { render, screen, fireEvent } from "@testing-library/react";
import { UserContext } from "./context/UserProvider";
import App from "./App";

jest.mock("axios", () => ({ get: jest.fn(), post: jest.fn() }));

test("Get Started opens the sign-in page", () => {
  render(<UserContext.Provider value={{ user: null }}><App /></UserContext.Provider>);
  expect(screen.getByRole("heading", {name: "mnema"})).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", {name:"Get Started"}));
  expect(window.location.pathname).toBe("/login");
});
