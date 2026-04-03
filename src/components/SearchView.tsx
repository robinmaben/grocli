import React, { useState, useCallback } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';

type Product = { name: string; price: string; ref?: string };
type Props = {
  products: Product[];
  onSearch: (query: string) => void;
  onAdd: (product: Product, index: number) => void;
  onGoToBasket: () => void;
  isSearching: boolean;
};

export function SearchView({ products, onSearch, onAdd, onGoToBasket, isSearching }: Props) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'input' | 'results'>('input');

  const handleSubmit = useCallback(() => {
    if (query.trim()) {
      onSearch(query.trim());
      setMode('results');
    }
  }, [query, onSearch]);

  const items = [
    ...products.map((p, i) => ({
      label: `  ${p.name} — ${p.price}`,
      value: String(i),
    })),
    { label: '🔍 Search again', value: 'search' },
    { label: '🛒 Go to basket / checkout', value: 'basket' },
  ];

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="green" paddingX={2} paddingY={1}>
      <Text bold color="white">🔍 Find Products</Text>

      {mode === 'input' && (
        <Box marginTop={1}>
          <Text color="gray">Search: </Text>
          <TextInput
            value={query}
            onChange={setQuery}
            onSubmit={handleSubmit}
            placeholder="e.g. milk, bread, sugar..."
          />
        </Box>
      )}

      {mode === 'results' && products.length > 0 && (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>Select a product to add, or choose an action:</Text>
          <Box marginTop={1}>
            <SelectInput
              items={items}
              onSelect={(item) => {
                if (item.value === 'search') {
                  setMode('input');
                  setQuery('');
                } else if (item.value === 'basket') {
                  onGoToBasket();
                } else {
                  const idx = parseInt(item.value, 10);
                  if (products[idx]) onAdd(products[idx], idx);
                }
              }}
            />
          </Box>
        </Box>
      )}

      {mode === 'results' && products.length === 0 && !isSearching && (
        <Box marginTop={1} flexDirection="column">
          <Text color="red">No products found for &quot;{query}&quot;</Text>
          <Box marginTop={1}>
            <SelectInput
              items={[
                { label: '🔍 Search again', value: 'search' },
                { label: '🛒 Go to basket', value: 'basket' },
              ]}
              onSelect={(item) => {
                if (item.value === 'search') {
                  setMode('input');
                  setQuery('');
                } else {
                  onGoToBasket();
                }
              }}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}
