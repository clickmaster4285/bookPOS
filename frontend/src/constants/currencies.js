import cl from 'currency-list';
import getSymbolFromCurrency from 'currency-symbol-map';


const allCurrencies = cl.default.currencyList.en_US;
export const CURRENCIES = Object.keys(allCurrencies).map(code => ({
  code,
  symbol: allCurrencies[code].symbol || getSymbolFromCurrency(code) || code,
  name: allCurrencies[code].name,
})).sort((a, b) => a.name.localeCompare(b.name));

export const getCurrencyByCode = (code) => {
  return CURRENCIES.find(c => c.code === code);
};
