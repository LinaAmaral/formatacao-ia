import { useState, type FormEvent } from "react";

interface SearchFormProps {
  suggestedCity: string;
  isLoading: boolean;
  onSearch: (city: string) => void;
}

const SearchForm = ({ suggestedCity, isLoading, onSearch }: SearchFormProps) => {
  const [typedCity, setTypedCity] = useState<string | null>(null);
  const city = typedCity ?? suggestedCity;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (city.trim()) onSearch(city.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={city}
        onChange={(event) => setTypedCity(event.target.value)}
        aria-label="Cidade"
        placeholder="Digite uma cidade"
        maxLength={100}
        className="min-w-0 flex-1 rounded-lg bg-white px-4 py-2 text-slate-900 shadow"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white shadow disabled:opacity-60"
      >
        Buscar
      </button>
    </form>
  );
};

export default SearchForm;
