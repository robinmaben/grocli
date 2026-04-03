import React from 'react';
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';

type Props = { message: string; isLoading?: boolean };

export function StatusBar({ message, isLoading = false }: Props) {
  return (
    <Box marginY={1}>
      {isLoading ? (
        <Text color="cyan"><Spinner type="dots" /> {message}</Text>
      ) : (
        <Text color="yellow">→ {message}</Text>
      )}
    </Box>
  );
}
