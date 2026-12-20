import { createRef } from 'react';
import { Sidebar, IconLabel } from '../packages/ui/dist/components/sidebar/index.js';

const anchor = createRef<HTMLAnchorElement>();
const label = createRef<HTMLLabelElement>();
const valid = <>
  <Sidebar as="a" href="/workspace" ref={anchor} />
  <Sidebar.Header as="label" htmlFor="query" ref={label} />
  <Sidebar.Item href="/docs" ref={anchor} label="Documentation" />
  <IconLabel as="label" htmlFor="query" ref={label} label="Query" />
</>;
// @ts-expect-error Selected anchor target cannot receive a button ref.
const wrongRef = <Sidebar as="a" ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error Default navigation root has no href.
const wrongNative = <Sidebar href="/wrong" />;
void [valid, wrongRef, wrongNative];
