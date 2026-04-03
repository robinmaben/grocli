import React, { useState, useCallback, useEffect } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import { Header } from './components/Header.js';
import { StatusBar } from './components/StatusBar.js';
import { LoginForm } from './components/LoginForm.js';
import { DeliveryPicker } from './components/DeliveryPicker.js';
import { SearchView } from './components/SearchView.js';
import { BasketView } from './components/BasketView.js';
import { tesco } from './tesco.js';
import type { Product } from './tesco.js';
import { loadCredentials, saveCredentials } from './credentials.js';

type AppState =
  | 'welcome'
  | 'login'
  | 'launching'
  | 'delivery'
  | 'search'
  | 'searching'
  | 'adding'
  | 'basket'
  | 'checkout'
  | 'done';

export function App() {
  const { exit } = useApp();
  const [state, setState] = useState<AppState>('welcome');
  const [status, setStatus] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [basketItems, setBasketItems] = useState<{ name: string; price: string }[]>([]);
  const [basketTotal, setBasketTotal] = useState('€0.00');
  const [savedCreds] = useState(() => loadCredentials());

  useInput((_input, key) => {
    if (key.escape) {
      tesco.close().catch(() => {});
      exit();
    }
  });

  // Welcome → auto-advance to login
  useEffect(() => {
    if (state === 'welcome') {
      const timer = setTimeout(() => setState('login'), 1500);
      return () => clearTimeout(timer);
    }
  }, [state]);

  const handleLogin = useCallback(async (email: string, password: string) => {
    setState('launching');
    setStatus('Opening browser...');
    try {
      await tesco.open();
      setStatus('Accepting cookies...');
      await tesco.acceptCookies();
      setStatus('Signing in...');
      await tesco.login(email, password);
      saveCredentials({ email, password });
      setStatus('Signed in! Choose delivery type.');
      setState('delivery');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    }
  }, []);

  const handleDelivery = useCallback(async (type: string) => {
    setState('launching');
    setStatus(`Setting up ${type} delivery...`);
    try {
      await tesco.goToSlots();
      if (type === 'whoosh') await tesco.selectWhoosh();
      else if (type === 'home-delivery') await tesco.selectHomeDelivery();
      else await tesco.selectClickCollect();
      setStatus('Delivery selected! Start shopping.');
      setState('search');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
      setState('search');
    }
  }, []);

  const handleSearch = useCallback(async (query: string) => {
    setState('searching');
    setStatus(`Searching for "${query}"...`);
    try {
      const results = await tesco.search(query);
      setProducts(results);
      setStatus(results.length > 0 ? `Found ${results.length} products` : 'No results');
      setState('search');
    } catch (err: any) {
      setStatus(`Search error: ${err.message}`);
      setProducts([]);
      setState('search');
    }
  }, []);

  const handleAdd = useCallback(async (product: Product, index: number) => {
    setState('adding');
    setStatus(`Adding ${product.name}...`);
    try {
      await tesco.addToBasket(product, index);
      setBasketItems((prev) => [...prev, { name: product.name, price: product.price }]);
      setStatus(`Added ${product.name}!`);
      setState('search');
    } catch (err: any) {
      setStatus(`Error adding: ${err.message}`);
      setState('search');
    }
  }, []);

  const handleGoToBasket = useCallback(async () => {
    setState('launching');
    setStatus('Loading basket...');
    try {
      await tesco.goToBasket();
      const info = await tesco.getBasketInfo();
      setBasketTotal(info.total);
      setState('basket');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
      setState('basket');
    }
  }, []);

  const handleCheckout = useCallback(async () => {
    setState('launching');
    setStatus('Proceeding to checkout...');
    try {
      await tesco.checkout();
      setStatus('Ready for final review in browser!');
      setState('done');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
      setState('done');
    }
  }, []);

  const isLoading = state === 'launching' || state === 'searching' || state === 'adding';

  return (
    <Box flexDirection="column">
      <Header />

      {status && <StatusBar message={status} isLoading={isLoading} />}

      {state === 'welcome' && <Text color="cyan">Welcome! Starting up...</Text>}

      {state === 'login' && <LoginForm onSubmit={handleLogin} saved={savedCreds} />}

      {state === 'delivery' && <DeliveryPicker onSelect={handleDelivery} />}

      {(state === 'search' || state === 'searching') && (
        <SearchView
          products={products}
          onSearch={handleSearch}
          onAdd={handleAdd}
          onGoToBasket={handleGoToBasket}
          isSearching={state === 'searching'}
        />
      )}

      {state === 'basket' && (
        <BasketView
          items={basketItems}
          total={basketTotal}
          onCheckout={handleCheckout}
          onContinueShopping={() => setState('search')}
        />
      )}

      {state === 'done' && (
        <Box flexDirection="column" borderStyle="round" borderColor="green" paddingX={2} paddingY={1}>
          <Text bold color="green">✅ Order ready for review!</Text>
          <Text dimColor>Check the browser window to complete your order.</Text>
          <Text dimColor>Press Esc to exit.</Text>
        </Box>
      )}

      <Box marginTop={1}>
        <Text dimColor>Press Esc to quit anytime</Text>
      </Box>
    </Box>
  );
}
