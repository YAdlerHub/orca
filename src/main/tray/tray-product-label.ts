import { PRODUCT_BRAND } from '../../shared/brand/product-brand'

export const trayAppName = { appName: PRODUCT_BRAND.productName }

export function trayTooltip(dev: { label: string | null } | null): string {
  const name = PRODUCT_BRAND.productName
  if (!dev) {
    return name
  }
  return dev.label ? `${name} DEV (${dev.label})` : `${name} DEV`
}
