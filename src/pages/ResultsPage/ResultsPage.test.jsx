import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { UserContext } from "../../context/UserProvider";
import ResultsPage from "./ResultsPage";
jest.mock("axios", () => ({ get: jest.fn(), post: jest.fn() }));
test("preselects at most five missing pictures, keeps duplicate words distinct and posts IDs only", async () => {
  axios.get.mockResolvedValue({ data: Array.from({length: 7}, (_, id) => ({
    id: id + 1, word: "wolf", translation: "loup", mnemonic_desc: "wolf in a loop",
    image_path: id === 0 ? "/saved.webp" : null,
  })) });
  axios.post.mockResolvedValue({});
  render(<UserContext.Provider value={{user:{id:9}}}><MemoryRouter initialEntries={["/decks/2/results"]}>
    <Routes><Route path="/decks/:deckId/results" element={<ResultsPage />} />
      <Route path="/decks/:deckId/visuals" element={<div>Saved</div>} /></Routes>
  </MemoryRouter></UserContext.Provider>);
  const boxes = await screen.findAllByRole("checkbox");
  expect(boxes).toHaveLength(6);
  expect(boxes[5]).toBeDisabled();
  fireEvent.click(boxes[0]);
  fireEvent.click(boxes[5]);
  fireEvent.click(screen.getByText("Create pictures"));
  await waitFor(() => expect(axios.post).toHaveBeenCalledWith(expect.stringContaining("/users/9/decks/2/words/generate-images"),
    {words: [3,4,5,6,7].map(id => ({id}))}, {withCredentials:true}));
  expect(await screen.findByText("Saved")).toBeInTheDocument();
});

test("study mode hides the next answer and works without images", async () => {
  const VisualsPage = require("../VisualsPage/VisualsPage").default;
  axios.get.mockResolvedValue({data:[
    {id:1,word:"wolf",translation:"loup",mnemonic_desc:"A wolf in a loop."},
    {id:2,word:"cat",translation:"chat",mnemonic_desc:"A cat chats."},
  ]});
  render(<UserContext.Provider value={{user:{id:9}}}><MemoryRouter initialEntries={["/decks/2/visuals"]}>
    <Routes><Route path="/decks/:deckId/visuals" element={<VisualsPage />} /></Routes>
  </MemoryRouter></UserContext.Provider>);
  expect(await screen.findByText("wolf")).toBeInTheDocument();
  expect(screen.queryByText("loup")).not.toBeInTheDocument();
  fireEvent.click(screen.getByText("Show answer"));
  expect(screen.getByText("loup")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Next card"));
  expect(screen.getByText("cat")).toBeInTheDocument();
  expect(screen.queryByText("chat")).not.toBeInTheDocument();
});
