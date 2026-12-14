import { useForm } from "react-hook-form";
import "./App.css";
import { Button } from "./components/Button";
import { formSchema, type FormInput, type FormValues } from "./lib/formSchema";

const App = () => {
const {control} = useForm<FormInput, unknown, FormValues>({
resolver: zodResolver
})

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
          <Button>Placeholder</Button>
        </div>
      </main>
    </>
  );
};

export default App;
