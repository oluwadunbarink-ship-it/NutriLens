import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta
          name="description"
          content="NutriLens — AI-powered nutrition and calorie tracking. Snap a photo, scan a barcode, or search 100+ foods to stay on top of your macros and reach your goals."
        />
        <meta name="theme-color" content="#0A0B0F" />
        <meta property="og:title" content="NutriLens" />
        <meta
          property="og:description"
          content="AI-powered nutrition and calorie tracking. Log meals in seconds and hit your health goals."
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}