const documentStyle = getComputedStyle(document.documentElement);
const textColor = documentStyle.getPropertyValue('--text-color');
const textColorSecondary = documentStyle.getPropertyValue(
    '--text-color-secondary',
);
const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

export const BAR_OPTIONS = {
    animation: {
        duration: 0,
    },
    plugins: {
        legend: {
            labels: {
                color: textColor,
                usePointStyle: true,
                font: {
                    weight: 700,
                },
                padding: 28,
            },
            position: 'bottom',
        },
    },
    scales: {
        x: {
            ticks: {
                color: textColorSecondary,
                font: {
                    weight: 500,
                },
            },
            grid: {
                display: false,
                drawBorder: false,
            },
        },
        y: {
            ticks: {
                color: textColorSecondary,
            },
            grid: {
                color: surfaceBorder,
                drawBorder: false,
            },
        },
    },
};
