import "./App.css";
import { Radio } from "./components/Radio";
const App = () => {
  return (
    <>
      <main className="flex flex-col gap-3 px-3 py-4 bg-white">
        <div className="gap-1 flex flex-col items-start">
          <h1 className="preset-2">Mortgage Calculator</h1>
          <button
            type="button"
            className="text-slate-700 preset-4 underline underline-offset-3"
          >
            Clear All
          </button>
          <Radio name="mah" value="gitu">
            Gue mah gitu orangnya
          </Radio>
        </div>
      </main>
    </>
  );
};

export default App;
