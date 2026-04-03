import React, { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';

type SavedCreds = { email: string; password: string } | null;
type Props = { onSubmit: (email: string, password: string) => void; saved: SavedCreds };

export function LoginForm({ onSubmit, saved }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'choose' | 'email' | 'password'>(saved ? 'choose' : 'email');

  if (step === 'choose' && saved) {
    return (
      <Box flexDirection="column" borderStyle="round" borderColor="blue" paddingX={2} paddingY={1}>
        <Text bold color="white">🔐 Saved login found</Text>
        <Box marginTop={1}>
          <SelectInput items={[
            { label: '✅ Continue with saved account', value: 'use' },
            { label: '🔑 Use different account', value: 'new' },
          ]} onSelect={(item) => {
            if (item.value === 'use') onSubmit(saved.email, saved.password);
            else setStep('email');
          }} />
        </Box>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="blue" paddingX={2} paddingY={1}>
      <Text bold color="white">🔐 Sign in to Tesco.ie</Text>
      <Box marginTop={1}>
        <Text color="gray">Email: </Text>
        {step === 'email' ? (
          <TextInput value={email} onChange={setEmail} onSubmit={() => setStep('password')} />
        ) : (
          <Text>{email}</Text>
        )}
      </Box>
      {step === 'password' && (
        <Box marginTop={1}>
          <Text color="gray">Password: </Text>
          <TextInput value={password} onChange={setPassword} onSubmit={() => onSubmit(email, password)} mask="*" />
        </Box>
      )}
    </Box>
  );
}
