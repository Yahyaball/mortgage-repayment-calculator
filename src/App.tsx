import "./App.css";
import { NumberField } from "./components/NumberField";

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
          <NumberField error="Oh no!">
            <NumberField.Label>Title</NumberField.Label>
            <NumberField.Input>Prefix</NumberField.Input>
            <NumberField.Error />
          </NumberField>
        </div>
      </main>
    </>
  );
};

export default App;
