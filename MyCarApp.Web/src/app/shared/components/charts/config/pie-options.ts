const documentStyle = getComputedStyle(document.documentElement);
const textColor = documentStyle.getPropertyValue('--text-color');

export const PIE_OPTIONS = {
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
};
