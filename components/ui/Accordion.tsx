'use client';

import React, { createContext, useContext, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Accordion Component
 *
 * An accessible accordion following the WAI-ARIA accordion pattern: each trigger
 * is a button inside a heading, wired to its panel with aria-controls, and each
 * open panel is a labelled region. Closed panels are inert, so Tab never lands
 * on something hidden. Supports single or multiple item expansion.
 *
 * @example
 * ```tsx
 * <Accordion type="single">
 *   <AccordionItem value="item-1">
 *     <AccordionTrigger>Question 1</AccordionTrigger>
 *     <AccordionContent>Answer 1</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */

// Context for accordion state management
interface AccordionContextValue {
  openItems: string[];
  toggleItem: (value: string) => void;
  type: 'single' | 'multiple';
}

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined);

function useAccordionContext() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion components must be used within an Accordion');
  }
  return context;
}

// Accordion Root Component
export interface AccordionProps {
  /** Content (AccordionItem components) */
  children: React.ReactNode;

  /** Type of accordion - single allows only one open, multiple allows many */
  type?: 'single' | 'multiple';

  /** Default open items (item values) */
  defaultValue?: string | string[];

  /** Additional CSS classes */
  className?: string;

  /** Controlled value for opened items */
  value?: string | string[];

  /** Callback when value changes */
  onValueChange?: (value: string | string[]) => void;

  /** Whether items can be collapsed (only used with type="single") */
  collapsible?: boolean;
}

export function Accordion({
  children,
  type = 'multiple',
  defaultValue,
  className = '',
  value,
  onValueChange,
  collapsible = false,
}: AccordionProps) {
  // Initialize open items based on type and defaultValue
  const getInitialValue = (): string[] => {
    if (value !== undefined) {
      return Array.isArray(value) ? value : [value];
    }
    if (defaultValue !== undefined) {
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
    }
    return [];
  };

  const [openItems, setOpenItems] = useState<string[]>(getInitialValue());

  // Update internal state if controlled value changes
  React.useEffect(() => {
    if (value !== undefined) {
      setOpenItems(Array.isArray(value) ? value : [value]);
    }
  }, [value]);

  const toggleItem = (itemValue: string) => {
    let newOpenItems: string[];

    if (type === 'single') {
      // Single mode: only one item open at a time
      // If collapsible is true, allow closing the open item
      if (openItems.includes(itemValue) && collapsible) {
        newOpenItems = [];
      } else {
        newOpenItems = [itemValue];
      }
    } else {
      // Multiple mode: toggle the item
      if (openItems.includes(itemValue)) {
        newOpenItems = openItems.filter(v => v !== itemValue);
      } else {
        newOpenItems = [...openItems, itemValue];
      }
    }

    setOpenItems(newOpenItems);

    // Call onValueChange if provided
    if (onValueChange) {
      const returnValue = type === 'single' ? newOpenItems[0] || '' : newOpenItems;
      onValueChange(returnValue);
    }
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem, type }}>
      <div className={`space-y-2 ${className}`.trim()}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

// Context for AccordionItem to pass value to children
interface AccordionItemContextValue {
  value: string;
  /** id of the trigger button, labels the panel */
  triggerId: string;
  /** id of the panel, controlled by the trigger */
  contentId: string;
}

const AccordionItemContext = createContext<AccordionItemContextValue | undefined>(undefined);

// AccordionItem Component
export interface AccordionItemProps {
  /** Unique identifier for this item */
  value: string;

  /** Content (AccordionTrigger and AccordionContent) */
  children: React.ReactNode;

  /** Additional CSS classes */
  className?: string;
}

export function AccordionItem({ value, children, className = '' }: AccordionItemProps) {
  const { openItems } = useAccordionContext();
  const isOpen = openItems.includes(value);
  const baseId = useId();

  return (
    <AccordionItemContext.Provider
      value={{ value, triggerId: `${baseId}-trigger`, contentId: `${baseId}-content` }}
    >
      <div
        className={`rounded-lg border border-gray-300 bg-white overflow-hidden ${className}`.trim()}
        data-state={isOpen ? 'open' : 'closed'}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

// AccordionTrigger Component
export interface AccordionTriggerProps {
  /** Trigger content (question text) */
  children: React.ReactNode;

  /** Additional CSS classes */
  className?: string;

  /** Heading level wrapping the button; match the page outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;

  /** Open/closed marker: a chevron that flips (default) or a + that becomes − */
  icon?: 'chevron' | 'plus';
}

/** + that turns into −: the vertical bar turns flat and fades */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" data-icon="plus" className="h-5 w-5 flex-shrink-0 text-gray-700">
      <path d="M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M10 4v12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={`origin-center transition-[transform,opacity] duration-200 motion-reduce:transition-none ${
          open ? 'rotate-90 opacity-0' : ''
        }`}
      />
    </svg>
  );
}

export function AccordionTrigger({ children, className = '', headingLevel = 3, icon = 'chevron' }: AccordionTriggerProps) {
  const context = useAccordionContext();

  // Get the value from parent AccordionItem
  const itemElement = React.useContext(AccordionItemContext);
  if (!itemElement) {
    throw new Error('AccordionTrigger must be used within an AccordionItem');
  }

  const { value, triggerId, contentId } = itemElement;
  const isOpen = context.openItems.includes(value);
  const Heading = `h${headingLevel}` as const;

  return (
    <Heading className="m-0">
      <button
        type="button"
        id={triggerId}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className={`
          flex w-full items-center justify-between gap-4 px-6 py-4 text-left
          transition-colors duration-200 motion-reduce:transition-none
          hover:bg-muted/40
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
          ${className}
        `.trim()}
        onClick={() => context.toggleItem(value)}
      >
        <span className="text-body font-medium text-foreground">
          {children}
        </span>
        {icon === 'plus' ? (
          <PlusMinus open={isOpen} />
        ) : (
          <ChevronDown
            className={`
              h-5 w-5 flex-shrink-0 text-gray-700 transition-transform duration-200 motion-reduce:transition-none
              ${isOpen ? 'rotate-180' : ''}
            `.trim()}
            aria-hidden="true"
          />
        )}
      </button>
    </Heading>
  );
}

// AccordionContent Component
export interface AccordionContentProps {
  /** Answer content */
  children: React.ReactNode;

  /** Additional CSS classes */
  className?: string;
}

export function AccordionContent({ children, className = '' }: AccordionContentProps) {
  const context = useAccordionContext();

  // Get the value from parent AccordionItem
  const itemElement = React.useContext(AccordionItemContext);
  if (!itemElement) {
    throw new Error('AccordionContent must be used within an AccordionItem');
  }

  const { value, triggerId, contentId } = itemElement;
  const isOpen = context.openItems.includes(value);

  // Closed panels stay in the DOM for the height transition, so `inert` keeps
  // them out of the tab order and the accessibility tree.
  return (
    <div
      id={contentId}
      role="region"
      aria-labelledby={triggerId}
      inert={!isOpen}
      className={`
        overflow-hidden transition-all duration-200 motion-reduce:transition-none
        ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}
      `.trim()}
    >
      <div className={`px-6 pb-4 pt-2 ${className}`.trim()}>
        <div className="text-body text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}
