/**
 * Progresso de rolagem do palco da Hero (0 = topo, 1 = saiu da tela). Ponto de extensão PREPARADO
 * para uma coreografia futura ligada à rolagem ("preparar, não implementar"): hoje nada visual
 * depende dele.
 *
 * Módulo mínimo de propósito: `useHeroScrollMotion` entra no bundle inicial da Home, e importar o
 * store/config da Hero ali puxaria o motor inteiro para o JavaScript inicial (revisão técnica).
 */
export const heroScrollProgress = { value: 0 };
