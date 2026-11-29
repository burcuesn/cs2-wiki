/**
 * Centers content and applies the site's horizontal padding.
 */
export default function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14 ${className}`}>{children}</div>;
}
