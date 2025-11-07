'use client';
import React from 'react';
import { CardWrapper, Row, Typography } from '../atoms';
interface StepperItem {
  title: string;
  date?: string;
  description?: string;
}
interface StepperProps {
  items: StepperItem[];
}
const Stepper: React.FC<StepperProps> = ({ items }) => {
  return (
    <>
      <CardWrapper noShadow noBorder className="min-h-40 max-h-90 overflow-y-auto p-3">
        <ol className="relative">
          {items.map((item, index) => (
            <li
              key={index}
              className={`relative ps-1 ${
                index !== items.length - 1
                  ? 'before:content-[""] before:absolute before:top-9 before:-left-0.5 before:h-full before:w-0.5 before:border-l-2 before:border-dashed before:border-purple-400'
                  : ''
              }`}
            >
              {/* Dot */}
              <Row className="absolute -start-[11px] top-4 w-5 h-5 bg-white border-2 border-purple-500 rounded-full justify-center">
                <span className="w-3 h-3 bg-purple-500 rounded-full" />
              </Row>
              {/* Content */}
              <CardWrapper noShadow noBorder className="pb-3">
                <Row className="justify-between">
                  <Typography variant="base" color="text-abyss">
                    {item.title}
                  </Typography>
                  <Typography variant="sm" className="text-abyss">
                    {item.date}
                  </Typography>
                </Row>
                {item.description && (
                  <Typography variant="sm" className="mt-1 text-sm " color="text-stone">
                    {item.description}
                  </Typography>
                )}
              </CardWrapper>
            </li>
          ))}
        </ol>
      </CardWrapper>
    </>
  );
};
export default Stepper;
