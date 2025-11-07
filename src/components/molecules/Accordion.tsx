'use client';

import { useState, ReactNode } from 'react';
import { Column, Icon, Row, Typography, Divider } from '../atoms';

interface AccordionItem {
  title: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
}

export default function Accordion({ items, multiple = false }: AccordionProps) {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const toggle = (index: number) => {
    if (multiple) {
      setOpenIndexes((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
      );
    } else {
      setOpenIndexes((prev) => (prev.includes(index) ? [] : [index]));
    }
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const isOpen = openIndexes.includes(index);
        return (
          <div key={index}>
            <Column className="my-4">
              <Row className="w-full cursor-pointer" onClick={() => toggle(index)}>
                <Typography variant="sm" weight="medium">
                  {item.title}
                </Typography>
                <Icon
                  name="ArrowDown01Icon"
                  className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </Row>
              {isOpen && <div className="mt-2">{item.content}</div>}
            </Column>
            {index < items.length - 1 && <Divider />}
          </div>
        );
      })}
    </div>
  );
}
