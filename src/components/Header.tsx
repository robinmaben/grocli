import React from 'react';
import { Box, Text } from 'ink';

export function Header() {
  const logo = `
  ╔═══════════════════════════════════╗
  ║        🛒  G R O C L I  🛒       ║
  ║   Tesco Ireland • Smart Orders    ║
  ╚═══════════════════════════════════╝`;

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Text color="green" bold>{logo}</Text>
    </Box>
  );
}
