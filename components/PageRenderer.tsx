'use client';

import { getComponent } from '@/lib/componentRegistry';

interface PageRendererProps {
  components: Array<{
    id: number;
    key: string;
    type: string;
    settings: Record<string, any>;
  }>;
}

export function PageRenderer({ components }: PageRendererProps) {
  if (!components || components.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8 sm:space-y-12 lg:space-y-16">
      {components.map((comp) => {
        const Component = getComponent(comp.type);
        if (!Component) {
          console.warn(`Unknown component type: ${comp.type} for key ${comp.key}`);
          return null;
        }

        // Ensure settings is always an object and cast to any to bypass TypeScript
        const props = (comp.settings || {}) as any;

        return <Component key={comp.id} {...props} />;
      })}
    </div>
  );
}