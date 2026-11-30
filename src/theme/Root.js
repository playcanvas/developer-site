import React from 'react';
import LocaleSuggestion from '@site/src/components/LocaleSuggestion';

// Root wraps every page and never unmounts, so the banner stays put across client-side navigation
export default function Root({ children }) {
    return (
        <>
            {children}
            <LocaleSuggestion />
        </>
    );
}
