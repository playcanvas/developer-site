import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { createStorageSlot } from '@docusaurus/theme-common';
import { useAlternatePageUtils } from '@docusaurus/theme-common/internal';
import IconClose from '@theme/Icon/Close';
import styles from './styles.module.css';

// GitHub Pages serves every visitor the English site, whatever their browser's language, so a
// reader who prefers another language the site is translated into is offered that version of
// the page instead. Each message is written in the language it offers, since the reader is on a
// page in a language they did not choose. Closing the banner hides it for good on that browser.
const MESSAGES = {
    ja: {
        label: '言語の切り替え',
        text: 'このサイトは日本語でもご覧いただけます。',
        link: '日本語で表示',
        close: '閉じる'
    }
};

const dismissed = createStorageSlot('locale-suggestion.dismissed');

// The first site locale that appears in the browser's language list, matched on the primary
// language subtag (`ja-JP` matches `ja`). A reader whose list puts English before Japanese
// therefore gets no banner.
function preferredLocale(locales) {
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const language of languages) {
        const primary = language?.toLowerCase().split('-')[0];
        const locale = locales.find(l => l.toLowerCase().split('-')[0] === primary);
        if (locale) {
            return locale;
        }
    }
    return null;
}

export default function LocaleSuggestion() {
    const { i18n: { currentLocale, locales } } = useDocusaurusContext();
    const { createUrl } = useAlternatePageUtils();
    const { search, hash } = useLocation();
    const [locale, setLocale] = useState(null);

    // Decided after hydration, since the server-rendered page cannot know the reader's
    // language. The banner is fixed-position, so appearing late shifts no content.
    useEffect(() => {
        const preferred = preferredLocale(locales);
        if (preferred && preferred !== currentLocale && MESSAGES[preferred] && dismissed.get() !== preferred) {
            setLocale(preferred);
        }
    }, [currentLocale, locales]);

    if (!locale) {
        return null;
    }

    const message = MESSAGES[locale];
    const dismiss = () => {
        dismissed.set(locale);
        setLocale(null);
    };

    // A plain link, not <Link>: the other locale is a separate build, so it needs a full page load
    return (
        <aside className={styles.banner} lang={locale} aria-label={message.label}>
            <div className={styles.body}>
                <p className={styles.text}>{message.text}</p>
                <a
                    className={clsx('button button--primary button--sm', styles.link)}
                    href={`${createUrl({ locale, fullyQualified: false })}${search}${hash}`}
                    hrefLang={locale}
                >
                    {message.link}
                </a>
            </div>
            <button
                type="button"
                className={clsx('clean-btn', styles.close)}
                aria-label={message.close}
                title={message.close}
                onClick={dismiss}
            >
                <IconClose width={14} height={14} strokeWidth={3.1} />
            </button>
        </aside>
    );
}
