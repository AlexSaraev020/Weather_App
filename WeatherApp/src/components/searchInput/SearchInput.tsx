import React from 'react'
import { Glyph } from '../pencil/icons'

interface SearchInputProps {
    city: string;
    setCity: (city: string) => void;
    handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    open: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({ city, setCity, handleSubmit, onKeyDown, open }) => (
    <form className="search card" role="search" onSubmit={handleSubmit}>
        <Glyph name="search" size={26} cls="mag" />
        <label htmlFor="q">Search</label>
        <input
            id="q"
            type="search"
            value={city}
            placeholder="city, region or country"
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded={open}
            aria-controls="suggests"
            aria-autocomplete="list"
            aria-describedby="qerr"
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={onKeyDown}
        />
        <button type="submit">Go</button>
    </form>
)
