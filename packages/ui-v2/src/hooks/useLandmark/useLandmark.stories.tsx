import preview from '@abmex/storybook/preview';
import { useRef, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useLandmark, type AriaLandmarkRole } from '.';

interface UseLandmarkDemoProps {
  /** Role of the first landmark. @default 'navigation' */
  role?: AriaLandmarkRole;
  /** Accessible name of the first landmark. @default 'Sections' */
  label?: string;
}

function Landmark({ role, label, children }: { role: AriaLandmarkRole; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { landmarkProps } = useLandmark({ role, 'aria-label': label }, ref);
  return (
    <div {...landmarkProps} ref={ref} className="flex flex-col items-start gap-2 rounded-base border border-border p-3">
      <Text tone="muted" size="sm">{role}: {label}</Text>
      {children}
    </div>
  );
}

/** Two landmarks built with useLandmark; focus a button, then press F6 and Shift+F6 to move between them. */
function UseLandmarkDemo({ role = 'navigation', label = 'Sections' }: UseLandmarkDemoProps) {
  return (
    <div className="flex gap-4">
      <Landmark role={role} label={label}>
        <Button variant="outline" size="sm">First</Button>
        <Button variant="outline" size="sm">Second</Button>
      </Landmark>
      <Landmark role="region" label="Details">
        <Button variant="outline" size="sm">Third</Button>
      </Landmark>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLandmark',
  component: UseLandmarkDemo,
  args: { role: 'navigation', label: 'Sections' },
  argTypes: { role: { control: 'select', options: ['navigation', 'region', 'search', 'complementary', 'form'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useLandmark` registers an element as an ARIA landmark and adds F6 / Shift+F6 navigation between landmarks, restoring focus to where it was last in each. [React Aria: useLandmark](https://react-aria.adobe.com/useLandmark)',
      },
    },
  },
});

export const Default = meta.story({});
