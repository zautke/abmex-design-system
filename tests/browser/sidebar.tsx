import React from 'react';
import { createRoot } from 'react-dom/client';
import { Sidebar } from '../../packages/ui/dist/components/sidebar/index.js';

function Fixture() {
  return <div style={{ display: 'flex', height: '100vh' }}>
    <Sidebar defaultWidth={280} minWidth={200} maxWidth={400}
      persistence={{ key: 'abmex-browser-test.sidebar', storage: window.localStorage }}>
      <Sidebar.Header>Workspace</Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Item label="Home" active />
        <Sidebar.Item label="Search" />
      </Sidebar.Content>
    </Sidebar>
    <main><button>After</button></main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
