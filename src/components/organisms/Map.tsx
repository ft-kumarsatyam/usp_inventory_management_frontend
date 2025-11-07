'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button, Column, Icon, Loader, Row, Typography } from '../atoms';
import { SearchBar } from '../molecules';
import lodash from 'lodash';

const MapClient = dynamic(() => import('../molecules/MapClient'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 flex justify-center items-center">
      <Loader />
    </div>
  ),
});

interface MapProps {
  show: boolean;
  position: [number, number];
  onClose?: () => void;
  onConfirm?: () => void;
  onCancel?: () => void;
  setPosition: React.Dispatch<
    React.SetStateAction<{
      address: string;
      name: string;
      district_id?: string;
      is_status: boolean;
      code?: string | undefined;
      id?: string | number | undefined;
      capacity?: string | undefined | null;
      lat?: number | undefined | null;
      long?: number | undefined | null;
      remarks?: string | undefined;
      assigned_to_inventory_manager?: number[] | undefined;
    }>
  >;
}

const Map = ({ show, position, onClose, onConfirm, setPosition }: MapProps) => {
  const [visible, setVisible] = useState(show);
  const [selectedPosition, setSelectedPosition] = useState<[number, number]>(position);
  const [searchPlace, setSearchPlace] = useState<string>('');

  useEffect(() => {
    setVisible(show);
    setSelectedPosition(position);
  }, [show, position]);

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };
  const handleSubmit = () => {
    setPosition((prev) => ({
      ...prev,
      lat: selectedPosition[0],
      long: selectedPosition[1],
    }));
    handleClose();
    onConfirm?.();
  };
  const debouncedHandlePlaceSearch = useMemo(() => {
    return lodash.debounce(async (query: string) => {
      if (!query.trim()) return;
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setSelectedPosition([lat, lon]);
        } else {
        }
      } catch (error) {
        console.error('Error fetching location: ', error);
      }
    }, 700);
  }, []);

  useEffect(() => {
    return () => {
      debouncedHandlePlaceSearch.cancel();
    };
  }, [debouncedHandlePlaceSearch]);
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50 bg-abyss/25"
      role="dialog"
    >
      <Column className="rounded-xl overflow-hidden shadow-lg w-[50%] h-[90%] flex flex-col bg-white relative">
        <Row className="flex justify-between px-2 pt-3">
          <Typography variant="base">Select Location</Typography>
          <Icon
            size={16}
            name="Cancel01Icon"
            onClick={handleClose}
            className=" cursor-pointer text-abyss hover:text-slate right-2 top-1.5 z-[1000]"
          />
        </Row>
        {/* Close Icon */}
        <div className="p-4 bg-white justify-between ">
          <SearchBar
            onChange={(e) => setSearchPlace(e)}
            onSearch={(e) => {
              setSearchPlace(e);
              debouncedHandlePlaceSearch(e);
            }}
            value={searchPlace}
          />
        </div>

        {/* Map Section */}
        <Row className="flex-grow px-4">
          <MapClient position={selectedPosition} setPosition={setSelectedPosition} />
        </Row>

        {/* Button Section */}
        <Row className="p-4 bg-white flex justify-end gap-4">
          <Button
            onClick={handleClose}
            variant="ghost"
            text="Cancel"
            className="w-full py-2.5 px-8"
          />
          <Button
            onClick={handleSubmit}
            variant="primary"
            text="Save"
            className="w-full py-2.5 px-8"
          />
        </Row>
      </Column>
    </div>
  );
};

export default Map;
