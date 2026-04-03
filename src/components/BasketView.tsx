import React from 'react';
import { Box, Text } from 'ink';
import SelectInput from 'ink-select-input';

type BasketItem = { name: string; price: string };
type Props = {
  items: BasketItem[];
  total: string;
  onCheckout: () => void;
  onContinueShopping: () => void;
};

export function BasketView({ items, total, onCheckout, onContinueShopping }: Props) {
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="yellow" paddingX={2} paddingY={1}>
      <Text bold color="white">🛒 Your Basket</Text>
      <Box flexDirection="column" marginTop={1}>
        {items.length > 0 ? (
          items.map((item, i) => (
            <Text key={i}> • {item.name} — {item.price}</Text>
          ))
        ) : (
          <Text dimColor>Loading basket...</Text>
        )}
      </Box>
      <Box marginTop={1}>
        <Text bold color="green">Total: {total}</Text>
      </Box>
      <Box marginTop={1}>
        <SelectInput
          items={[
            { label: '✅ Proceed to Checkout', value: 'checkout' },
            { label: '🔍 Continue Shopping', value: 'continue' },
          ]}
          onSelect={(item) =>
            item.value === 'checkout' ? onCheckout() : onContinueShopping()
          }
        />
      </Box>
    </Box>
  );
}
