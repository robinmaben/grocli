import React from 'react';
import { Box, Text } from 'ink';
import SelectInput from 'ink-select-input';

type Props = { onSelect: (type: string) => void };

const items = [
  { label: '⚡ Whoosh (1-hour delivery)', value: 'whoosh' },
  { label: '🚚 Home Delivery (scheduled)', value: 'home-delivery' },
  { label: '🏪 Click & Collect', value: 'click-collect' },
];

export function DeliveryPicker({ onSelect }: Props) {
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="magenta" paddingX={2} paddingY={1}>
      <Text bold color="white">📦 Choose Delivery Type</Text>
      <Box marginTop={1}>
        <SelectInput items={items} onSelect={(item) => onSelect(item.value)} />
      </Box>
    </Box>
  );
}
