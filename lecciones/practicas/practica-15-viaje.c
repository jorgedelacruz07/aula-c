#include <math.h>
#include <stdio.h>

int main(void) {
    int anterior, destino;
    double capacidad, peso, demanda;
    if (scanf("%d %d %lf %lf %lf", &anterior, &destino, &capacidad, &peso, &demanda) != 5
        || !isfinite(capacidad) || !isfinite(peso) || !isfinite(demanda)
        || capacidad < 300.0 || capacidad > 1000.0 || peso <= 0.0 || demanda <= 0.0) {
        printf("Entrada invalida\n");
        return 1;
    }
    /* Convertir antes de restar evita una resta entera que podría desbordarse.
     * Incluso sin cambiar de piso, el modelo cobra un nivel de operación. */
    double salto = fabs((double)destino - (double)anterior) + 1.0;
    double razon = peso / capacidad;
    double energia = 0.020 * salto * (1.0 + 1.5 * razon) * demanda;
    int sobrecarga = razon > 0.80;
    double elongacion;
    if (sobrecarga) {
        elongacion = 0.0050 * salto * razon * razon * demanda;
    } else {
        elongacion = 0.0015 * salto * razon;
    }
    if (!isfinite(energia) || !isfinite(elongacion)) {
        printf("Entrada invalida\n");
        return 1;
    }
    printf("Salto: %.0f | Ocupacion: %.3f\n", salto, razon);
    printf("Energia: %.6f kWh | Elongacion: %.6f mm | Sobrecarga: %d\n",
           energia, elongacion, sobrecarga);
    return 0;
}
