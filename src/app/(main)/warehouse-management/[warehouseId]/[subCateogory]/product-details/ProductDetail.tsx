'use client';
import Image from 'next/image';
import Barcode from 'react-barcode';
import React, { useEffect, useRef, useState } from 'react';
import { Button, CardWrapper, Chip, Column, Icon, Modal, Row, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getProductDetailsSlice } from '@/store/slices/getProductDetailsSlice';
import { useSearchParams } from 'next/navigation';
import { buildImageUrl } from '@/lib/buildImageUrl';

const ProductDetail = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const barcodeRef = useRef<HTMLDivElement>(null);
  const { data } = useAppSelector((state) => state.getProductDetail);
  const productId = searchParams.get('subCategoryId');
  const [showViewItem, setShowViewItem] = useState<boolean>(false);
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);

  useEffect(() => {
    if (productId) {
      dispatch(getProductDetailsSlice(productId));
    }
  }, [dispatch, productId]);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && barcodeRef.current) {
      const html = barcodeRef.current.innerHTML;
      printWindow.document.write(`
      <html>
        <head><title>Print Barcode</title></head>
        <body onload="window.print();window.close()">
          ${html}
        </body>
      </html>
    `);
      printWindow.document.close();
    }
  };

  const handleDownload = () => {
    const svg = barcodeRef.current?.querySelector('svg');
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgData = serializer.serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `${data?.product_id || 'barcode'}.png`;
      link.click();
    };
    img.src = url;
  };

  const imageList = data?.images ?? [];
  const FILE_BASE_URL = process.env.NEXT_PUBLIC_BASE_IMAGE_URL;

  const getFileName = (url: string): string => {
    return url?.split('/').pop() || 'download';
  };
  const handleFileDownload = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = getFileName(url);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <>
      {showViewItem && selectedFileUrl && (
        <Modal
          showAccept={false}
          showDecline={false}
          className="max-w-5xl scroll-hide"
          onDecline={() => {
            setShowViewItem(false);
            setSelectedFileUrl(null);
          }}
          title="preview"
        >
          {selectedFileUrl.endsWith('.pdf') && (
            <iframe
              src={selectedFileUrl}
              title="Document Preview"
              className="h-[70vh] w-full rounded"
            />
          )}
        </Modal>
      )}

      <CardWrapper className="flex w-full flex-col lg:flex-row gap-6">
        <Row className="flex-col justify-start items-start">
          <Row className="justify-center bg-fog rounded-lg relative h-96 w-96 p-0.5">
            <Chip label={data?.condition ?? ''} className="absolute top-[5%] left-[5%] p-0.5" />
            <Image
              src={buildImageUrl(imageList[0]?.item_sub_image)}
              alt="Main product image"
              width={300}
              height={300}
              className="max-w-full max-h-full object-contain"
            />
          </Row>
          <Row className="gap-2 pt-3 flex-wrap">
            {imageList.slice(1, 5).map((img, index) => (
              <Row key={index} className="justify-center bg-fog rounded w-20 h-20">
                <Image
                  src={buildImageUrl(img.item_sub_image)}
                  alt={`Product image ${index + 1}`}
                  width={48}
                  height={48}
                  className="max-w-full max-h-full object-contain"
                />
              </Row>
            ))}
          </Row>
        </Row>

        <Column className="gap-2">
          <Typography align="left" variant="2xl">
            {data?.item_name ?? 'Product Name'}
          </Typography>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-4">
            {[
              ['Serial Number:', data?.serial_number],
              ['HSN Code:', data?.hsn_code],
              ['Warehouse', `#${data?.warehouse?.code} ${data?.warehouse?.name}`],
              ['Category', data?.category?.subcategories[0]?.category_name],
              ['Sport', data?.sport_type],
              ['Item Label', data?.item_label],
              ['Item Type', data?.item_type],
              ['Purchase Date', data?.purchase_date?.slice(0, 10)?.split('-').reverse().join('/')],
              ['Product Value', `₹${data?.product_value?.toFixed(2)}`],
              [
                'Invoice',
                data?.upload_invoice && data.upload_invoice !== 'null'
                  ? data.upload_invoice.length > 12
                    ? `${data.upload_invoice.slice(0, 12)}...`
                    : data.upload_invoice
                  : '-',
                data?.upload_invoice && data.upload_invoice !== 'null'
                  ? `${FILE_BASE_URL}${data.upload_invoice}`
                  : null,
              ],
              [
                'Product description Sheet',
                data?.upload_product_description_sheet_url &&
                data.upload_product_description_sheet_url !== 'null'
                  ? data.upload_product_description_sheet_url.length > 12
                    ? `${data.upload_product_description_sheet_url.slice(0, 12)}...`
                    : data.upload_product_description_sheet_url
                  : '-',
                data?.upload_product_description_sheet_url &&
                data.upload_product_description_sheet_url !== 'null'
                  ? `${FILE_BASE_URL}${data.upload_product_description_sheet_url}`
                  : null,
              ],
              ['Product ID', `#${data?.product_id}`],
            ].map(([label, value, downloadable], idx) => (
              <div key={idx} className="flex flex-col gap-0.5">
                <Typography variant="sm" className="text-nowrap">
                  {label}
                </Typography>
                <Row className="gap-2">
                  <Typography
                    className="text-stone truncate max-w-38"
                    weight="medium"
                    variant="sm"
                    tooltip={value || '-'}
                  >
                    {value || '-'}
                  </Typography>
                  {downloadable && (
                    <Row className="mt-auto gap-2">
                      <Icon
                        name="ViewIcon"
                        className="text-stone"
                        onClick={() => {
                          setSelectedFileUrl(downloadable as string);
                          setShowViewItem(true);
                        }}
                      />
                      <Icon
                        name="Download01Icon"
                        className="text-stone cursor-pointer"
                        onClick={() => handleFileDownload(downloadable)}
                      />
                    </Row>
                  )}
                </Row>
              </div>
            ))}
          </div>

          {data?.product_id && (
            <Row className="gap-2 mt-3 justify-start">
              <div className="p-0.5 border rounded-lg border-fog" ref={barcodeRef}>
                <Barcode value={data.product_id} width={2.5} height={55} fontSize={12} />
              </div>
              <Column className="gap-2 mt-auto">
                <Button
                  iconClassName="p-0"
                  className="p-1 md:p-2"
                  icon="PrinterIcon"
                  variant="ghost"
                  onClick={handlePrint}
                />
                <Button
                  iconClassName="p-0"
                  className="p-1 md:p-2"
                  icon="Download01Icon"
                  variant="ghost"
                  onClick={handleDownload}
                />
              </Column>
            </Row>
          )}
        </Column>
      </CardWrapper>
    </>
  );
};

export default ProductDetail;
