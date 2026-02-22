import { Component, ViewChild, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { ReportService } from '../../../core/dashboard/service/report.service';
import { ApexNoData } from 'ng-apexcharts';

import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexResponsive,
  ApexXAxis,
  ApexLegend,
  ApexFill,
  ApexGrid,
  ApexStroke,
  ApexMarkers,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexYAxis,
  ApexAnnotations,
  
} from 'ng-apexcharts';
import { Sort } from '@angular/material/sort';
import { DataService } from 'src/app/shared/data/data.service';
import { ApexNonAxisChartSeries } from 'ng-apexcharts';
import { recentPatients, upcomingAppointments } from 'src/app/shared/models/models';
import { DashboardService } from '../service/dashboard.service';
export type ChartOptions = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  series: ApexAxisChartSeries | any;
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chart: ApexChart | any;
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataLabels: ApexDataLabels | any;
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plotOptions: ApexPlotOptions | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  markers: ApexMarkers | any;
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responsive: ApexResponsive[] | any;
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  xaxis: ApexXAxis | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  legend: ApexLegend | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  yaxis: ApexYAxis | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fill: ApexFill | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tooltip: ApexTooltip | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  grid: ApexGrid | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stroke: ApexStroke | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  labels: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  title: ApexTitleSubtitle;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  annotations: ApexAnnotations | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  toolbar: any | any;
  noData?: ApexNoData;
};

interface data {
  value: string ;
}

type ModalityRow = { modalidad: string; total_citas: number; pacientes_unicos: number };

// Gráfico de pastel para pacientes por modalidad para psicologos 06.08.2025
export type ChartOptionsPie = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: any;
  responsive: ApexResponsive[];
  colors: string[];
  title: ApexTitleSubtitle;
  legend?: ApexLegend;
  dataLabels?: ApexDataLabels; 
};

// Gráfico de barras para pacientes por facultades para psicologos 06.08.2025
export type ChartOptionsFacultades = {
  series: ApexAxisChartSeries;
  chart?: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  grid: ApexGrid;
  colors: string[];
  legend: ApexLegend;
};

// Gráfico de area para la frecuencia de citas por mes para estudiantes psicologos 06.08.2025
export type ChartOptionsAreaMeses = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  yaxis: ApexYAxis;
  title: ApexTitleSubtitle;
  labels: string[];
  legend: ApexLegend;
  subtitle: ApexTitleSubtitle;
};

// Gráfico de pastel para citas por genero para psicologos
export type ChartOptionsPieGender = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  responsive: ApexResponsive[];
  colors?: string[];
  legend?: ApexLegend;
  dataLabels?: ApexDataLabels;
  title?: ApexTitleSubtitle;
};

// Propiedades general de los gráficos para todos los roles
export type ChartOptionsTwo = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  series: ApexAxisChartSeries | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chart: ApexChart | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  xaxis: ApexXAxis | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataLabels: ApexDataLabels | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  grid: ApexGrid | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fill: ApexFill | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  markers: ApexMarkers | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  yaxis: ApexYAxis | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stroke: ApexStroke | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  title: ApexTitleSubtitle | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  labels: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responsive: ApexResponsive[] | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plotOptions: ApexPlotOptions | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tooltip: ApexTooltip | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  legend: ApexLegend | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
};

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent {
  public routes = routes;
  public selectedValue : string = "2025";
  public selectedMonth : string = "ENERO";
  @ViewChild('chart') chart!: ChartComponent;
  public showAreaChart = false;
  public availableYears: number[] = [];
  public chartOptionsOne: Partial<ChartOptions>;
  public chartOptionsOneTwo: Partial<ChartOptionsTwo>;
  
  public chartOptionsTwo: Partial<ChartOptions>;

  public recentPatients: Array<recentPatients> = [];
  public upcomingAppointments: Array<upcomingAppointments> = [];
 
  public appointments:any = [];

  public num_appointments_current:number = 0;
  public num_appointments_before:number = 0;
  public porcentaje_d:number = 0;

  public num_patients_current:number = 0;
  public num_patients_before:number = 0;
  public porcentaje_dp:number = 0;

  public num_appointments_attetion_current:number = 0;
  public num_appointments_attetion_before:number = 0;
  public porcentaje_da:number = 0;

  public appointments_total_current:number = 0;
  public appointments_total_before:number = 0;
  public porcentaje_dt:number = 0;

  public appointments_by_month: any = {};

  // Contadores para pacientes por género y modalidad
  public malePatientsCount: number = 0;
  public femalePatientsCount: number = 0;
  public onlineCount: number = 0;
  public presencialCount: number = 0;

  //contadores para pacientes por facultad
  public civilCount: number = 0;
  public electricaCount = 0;
  public industrialCount = 0;
  public arquitecturaCount = 0;
  public sistemasCount = 0;
  public quimicaCount = 0;
  public mecanicaCount = 0;

  // Gráficas
  public query_patient_by_genders:any = [];
  public query_patients_speciality:any = [];
  public query_patients_speciality_percentage:any = [];
  public query_income_year:any = [];
  public user:any;

  // Gráfico de barras para citas por mes por facultad
  public appointmentsByFaculty: any[] = [];
  public facultyCountsMap: { [label: string]: number } = {};


  getMonthKeys(): string[] {
    return Object.keys(this.appointments_by_month);
  }

  constructor(
    public data : DataService,
    public dashboardService: DashboardService,
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) {
    this.chartOptionsOne = {
      chart: {
        height: 230,
        type: 'bar',
        stacked: true,
        toolbar: {
          show: false,
        },
      
      },
      grid: {
        show: true, 
        xaxis: {
          lines: {
            show: false
           }
         },  
        yaxis: {
          lines: { 
            show: true 
           }
         },   
        },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: 'bottom',
              offsetX: -10,
              offsetY: 0,
            },
          },
        },
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '15%',
        },
      },
      dataLabels: {
        enabled: false,
      },
      series: [
        {
          name: 'Mes',
          color: '#2E37A4',
          data: [20, 30, 41, 67, 22, 43, 40, 10, 30, 20, 40],//[20, 30, 41, 67, 22, 43, 40, 10, 30, 20, 40],
        },
      ],
      xaxis: {
        categories: [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ],
          axisBorder: {
            show: false, // set to false to hide the vertical gridlines
          },
        },
    };
    this.chartOptionsTwo = {
      series: [],
      labels: [],
      chart: {
        type: 'donut',
        height: 200,
        width: 200,
        toolbar: {
          show: false,
        },
      },
      legend: {
        show: false
      },
      plotOptions: {
        bar: {
            horizontal: false,
            columnWidth: '50%'
        },
    },
      dataLabels: {
        enabled: false,
      },
      responsive: [{
        breakpoint: 480,
        options: {
            chart: {
                width: 200
            },
            legend: {
              show: false
            }
        }
    }],
    };
    this.chartOptionsOneTwo = {
      chart: {
        height: 200,
        type: 'line',
        toolbar: {
          show: false,
        },
      },
      grid: {
        show: true, 
        xaxis: {
          lines: {
            show: false
           }
         },  
        yaxis: {
          lines: { 
            show: true 
           }
         },   
        },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: 'smooth',
      },
      series: [
        {
          name: 'Income',
          color: '#2E37A4',
          data: [],// [45, 60, 75, 51, 42, 42, 30],
        },
      ],
      xaxis: {
        categories: [],// ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
      },
    };
    this.recentPatients = this.data.recentPatients;
    this.upcomingAppointments = this.data.upcomingAppointments;
    this.initAvailableYears();

  }

  private initAvailableYears(): void {
    const currentYear = new Date().getFullYear();
    this.availableYears = [];
    for (let year = 2025; year <= currentYear; year++) {
      this.availableYears.push(year);
    }
  }

  ngOnInit(): void {
    this.user = this.dashboardService.authService.user;
    if (this.user.roles.includes("Super-Admin") || this.user.permissions.includes("admin_dashboard")) {
      this.dashboardService.dashboardAdmin({}).subscribe((resp: any) => {
       
        this.num_appointments_current = resp.num_appointments_current;
        this.updateModalityChart(resp.modality_stats);
        this.updateAppointmentsByMonthChart(resp.appointments_by_month_real);
        this.updateAppointmentsBySchoolTotals(resp.appointments_by_faculty);

        // Actualiza las cajas con todas las citas por escuela
        this.updateFacultyCountsFromAllAppointments(resp.all_appointments_by_school);

        if (resp.gender_stats) {
          this.updateGenderChart(resp.gender_stats);
        }
      });
    }

      //DATOS PARA EL PACIENTE (ESTUDIANTE)
      this.user = this.dashboardService.authService.user;
        if (this.user.roles.includes("Estudiante") || this.user.permissions.includes("patient_dashboard")) {
          this.dashboardService.dashboardPaciente().subscribe((resp: any) => {
            this.updatePatientAppointmentsChart(resp.appointments_stats);
          });
      }

        // DOCTOR (psicología)
         if (this.user.roles.includes('Doctor psicologia') || this.user.permissions.includes('doctor_dashboard')) {
          const now   = new Date();
          const month = now.getMonth() + 1;
          this.showAreaChart = true;
          this.dashboardService.dashboardDoctor({ year: this.selectedValue }).subscribe((resp: any) => {
            this.updateDoctorAppointmentsChart(resp?.appointments_stats ?? []);            // Gráfico de modalidad
            this.updateModalityBarFromAPI(resp?.appointments_by_modality_month ?? []); //citas atendidas por modalidad (en linea o presencial)
            // Gráfico de género
            this.updateGenderPieFromAPI(resp?.gender_stats);
            // Gráfico de frecuencia por mes
            this.updateDoctorFrequencyArea(resp?.appointments_frequency_year ?? []);
          });
        }

        //FUNCIONARIO
        if (this.user.roles.includes('Funcionario') || this.user.permissions.includes('funcionario_dashboard')) {
          this.dashboardService.dashboardFuncionario().subscribe((resp: any) => {
            this.updateFuncionarioAppointmentsChart(resp.appointments_stats);
          });
        }

    // Mejorar la gráfica chartOptionsOne: por mes y tipo área, con datos de ejemplo
    this.chartOptionsOne = {
      chart: {
        height: 230,
        type: 'area',
        toolbar: {
          show: false,
        },
        zoom: {
          enabled: false
        }
      },
      grid: {
        show: true,
        xaxis: {
          lines: {
            show: false
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: 'bottom',
              offsetX: -10,
              offsetY: 0,
            },
          },
        },
      ],
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: 'smooth',
        width: 2
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4,
          opacityTo: 0.9,
          stops: [0, 90, 100]
        }
      },
      series: [
        {
          name: 'Consultas',
          color: '#2E37A4',
          data: [25, 32, 45, 60, 48, 55, 70, 65, 58, 62, 75, 80],
        },
        {
          name: 'Ingresos',
          color: '#00D3C7',
          data: [15, 22, 35, 50, 38, 45, 60, 55, 48, 52, 65, 70],
        }
      ],
      xaxis: {
        categories: [
          'Enero',
          'Febrero',
          'Marzo',
          'Abril',
          'Mayo',
          'Junio',
          'Julio',
          'Agosto',
          'Septiembre',
          'Octubre',
          'Noviembre',
          'Diciembre',
        ],
        axisBorder: {
          show: false,
        },
      },
      legend: {
        show: true,
        position: 'top'
      }
    };
  }

  ngAfterViewInit(): void {
    // Asegurar que el gráfico de área se renderice correctamente cuando la vista esté lista
    if (this.showAreaChart) {
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 200);
    }
  }

  public onYearChange(): void {
    this.showAreaChart = false;
    this.cdr.detectChanges();
    
    this.dashboardService.dashboardDoctor({ year: this.selectedValue }).subscribe((resp: any) => {
      this.updateDoctorAppointmentsChart(resp?.appointments_stats ?? []);
      this.updateModalityBarFromAPI(resp?.appointments_by_modality_month ?? []);
      this.updateGenderPieFromAPI(resp?.gender_stats);
      this.updateDoctorFrequencyArea(resp?.appointments_frequency_year ?? []);
    });
  }

  descargarExcel() {
    this.reportService.descargarExcel();   // servicio de excel (total por carrera)
  }

  public sortData(sort: Sort) {
    const data = this.recentPatients.slice();
    const datas = this.upcomingAppointments.slice();

    if (!sort.active || sort.direction === '') {
      this.recentPatients = data;
      this.upcomingAppointments = datas;

    } else {
      this.recentPatients = data.sort((a, b) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
      this.upcomingAppointments = datas.sort((a, b) => {
         // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
         // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  selecedList: data[] = [
    {value: 'ENE'},
    {value: 'BRE'},
    {value: 'MAR'},
    {value: 'ABR'},
    {value: 'MAR'},
    {value: 'JUN'},
    {value: 'JUL'},
    {value: 'AGOS'},
    {value: 'SEP'},
    {value: 'OCT'},
    {value: 'NOVI'},
    {value: 'DIC'},
  ];

  //Grafico 1: Barras simples para citas por facultad en el mes actual
  public chartOptionsBarSimple: Partial<ChartOptions> = {
    series: [
      {
        name: "Consultas",
        data: []
      }
    ],
    chart: {
      height: 400,
      type: "bar"
    },
    title: {
      text: "Citas por escuela (Mes actual)"
    },
    xaxis: {
      categories: []
    },
    colors: ['#2E37A4'],
    dataLabels: {
      enabled: true
    },
    grid: {
      show: true,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    }
  };
  // Normalizar la función para actualizar el gráfico de citas por escuela
  // Normaliza nombres a las claves que usas en las cards
  private normalizeSchoolName(raw: string): string {
    if (!raw) return '';
    const clean = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

    const map: Record<string, string> = {
      'INGENIERIA CIVIL': 'Ingeniería Civil',
      'INGENIERIA ELECTRICA': 'Ingeniería Eléctrica',
      'INGENIERIA INDUSTRIAL': 'Ingeniería Industrial',
      'ARQUITECTURA': 'Arquitectura',

      // Variantes para Sistemas Informáticos
      'SISTEMAS INFORMATICOS': 'Sistemas Informáticos',
      'INGENIERIA DE SISTEMAS INFORMATICOS': 'Sistemas Informáticos',
      'INGENIERIA EN SISTEMAS INFORMATICOS': 'Sistemas Informáticos',

      'QUIMICA Y ALIMENTOS': 'Química y Alimentos',
      'INGENIERIA MECANICA': 'Ingeniería Mecánica',
    };

    return map[clean] ?? raw; // si no está en el mapa, deja el original
  }

  //función para actualizar el gráfico de pacientes por género
  private updateGenderChart(stats: { male: number, female: number }): void {
    // Actualiza los contadores
    this.malePatientsCount = stats.male;
    this.femalePatientsCount = stats.female;

    this.chartOptionsBarHorizontal = {
      series: [{
        name: "Pacientes",
        data: [stats.male, stats.female]
      }],
      chart: {
        height: 150,
        type: "bar",
        toolbar: {
          show: false
        }
      },
      plotOptions: {
        bar: {
          horizontal: true
        }
      },
      title: {
        text: "Pacientes por género"
      },
      xaxis: {
        categories: ["Masculino", "Femenino"]
      },
      colors: ['#2E37A4', '#E91E63'], // Colores consistentes con el tema
      dataLabels: {
        enabled: false
      },
      grid: {
        show: true,
        xaxis: {
          lines: {
            show: false
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      }
    };
  }

  // Gráfico 2: Barras horizontales
  public chartOptionsBarHorizontal: Partial<ChartOptions> = {
    series: [{
      name: "Género",
      data: [0, 0] // Valores iniciales
    }],
    chart: {
      height: 150,
      type: "bar",
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        horizontal: true
      }
    },
    title: {
      text: "Estadísticas por sexo (cargando...)"
    },
    xaxis: {
      categories: ["Masculino", "Femenino"]
    },
    colors: ['#85cbebff', '#E91E63'],
    dataLabels: {
      enabled: true
    },
    grid: {
      show: true,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    }
  }
  
  public chartOptionsBarHorizontalmodalidad: Partial<ChartOptions> = {
      series: [
        {
          name: "Consultas",
          data: [0, 0]
        }
      ],
      chart: {
        height: 150,
        type: "bar",
        toolbar: {
          show: false
        }
      },
      plotOptions: {
        bar: {
          horizontal: true
        }
      },
      title: {
        text: "Estadísticas por modalidad (cargando...)"
      },
      xaxis: {
        categories: ["Presencial", "En línea"]
      },
      colors: ['#008FFB', '#00E396'],
      dataLabels: {
        enabled: true
      },
      grid: {
        show: true,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        }
      }
    } 


  //MODADALITY 05.08.2025
  private updateModalityChart(stats: { online: number, presencial: number }): void {

      this.presencialCount = stats.presencial;
      this.onlineCount = stats.online;

      this.chartOptionsBarHorizontalmodalidad = {
        series: [
          {
            name: "Consultas",
            data: [stats.presencial, stats.online]
          }
        ],
        chart: {
          height: 150,
          type: "bar",
          toolbar: {
            show: false
          }
        },
        plotOptions: {
          bar: {
            horizontal: true
          }
        },
        title: {
          text: "Estadísticas por modalidad"
        },
        xaxis: {
          categories: [
            "Presencial",
            "En línea"
          ]
        },
        colors: ['#008FFB', '#00E396'],
        dataLabels: {
          enabled: true
        },
        grid: {
          show: true,
          xaxis: {
            lines: {
              show: true
            }
          },
          yaxis: {
            lines: {
              show: true
            }
          }
        }
      };
    }

    //Para el psicologo: Función para actualizar el gráfico de citas atendidas por mes para psicologo canceladas vs atendidas
    private updateDoctorAppointmentsChart(data: any[]): void {
    const canceladas = Array(12).fill(0);
    const atendidas = Array(12).fill(0);

    data.forEach(item => {
      const index = item.mes_num - 1;
      canceladas[index] = item.citas_canceladas || 0;
      atendidas[index] = item.citas_atendidas || 0;
    });

    this.chartOptionsBarGrouped = {
      ...this.chartOptionsBarGrouped,
      series: [
        { name: "Citas canceladas", data: canceladas, color: "#FF4560" },
        { name: "Citas atendidas", data: atendidas, color: "#00E396" }
      ]
    };
  }

  //Funcion para la frecuencia por mes de citas de cada doctor
  private updateDoctorFrequencyArea(rows: Array<{
    mes_num: number;
    mes_abrev: string;
    total_citas: number;
    citas_atendidas: number;
    citas_pendientes: number;
  }> = []): void {
    const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

    const total: number[]      = Array(12).fill(0);
    const atendidas: number[]  = Array(12).fill(0);
    const pendientes: number[] = Array(12).fill(0);

    rows.forEach(r => {
      const i = (r.mes_num ?? 0) - 1;
      if (i >= 0 && i < 12) {
        total[i]      = Number(r.total_citas)      || 0;
        atendidas[i]  = Number(r.citas_atendidas)  || 0;
        pendientes[i] = Number(r.citas_pendientes) || 0;
      }
    });

    // Primero ocultamos el gráfico
    this.showAreaChart = false;
    
    // Actualizamos los datos
    this.chartOptionsAreaMeses = {
      ...this.chartOptionsAreaMeses,
      series: [
        { name: 'Total',      data: total.map(t => t ?? 0) },
        { name: 'Atendidas',  data: atendidas.map(a => a ?? 0) },
        { name: 'Pendientes', data: pendientes.map(p => p ?? 0) },
      ],
      chart: {
        ...(this.chartOptionsAreaMeses.chart || {}),
        type: 'area',
        height: 350,
        zoom: { enabled: false },
      },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth' },
      xaxis: { categories: meses },
      yaxis: { title: { text: 'Citas' } },
      labels: meses,
      title: { text: `Citas por mes (${this.selectedValue})`, align: 'left' },
      subtitle: { text: 'Total / Atendidas / Pendientes', align: 'left' },
      legend: { horizontalAlign: 'left' },
    };

    // Forzar re-render con un timeout más largo para asegurar que Angular procese los cambios
    setTimeout(() => {
      this.showAreaChart = true;
      // Forzar la detección de cambios para asegurar que el gráfico se renderice
      this.cdr.detectChanges();
    }, 150);
  }

  // Función para actualizar el gráfico de citas por facultad
    private updateAppointmentsBySchoolTotals(
      rows: Array<{ escuela: string; total_citas_atendidas: number }> = []
    ): void {
      this.facultyCountsMap = {};

    // Normaliza y acumula
    rows.forEach(r => {
      const key = this.normalizeSchoolName(r.escuela || '');
      const val = Number(r.total_citas_atendidas) || 0;
      this.facultyCountsMap[key] = (this.facultyCountsMap[key] || 0) + val;
    });

    // Orden visual igual a los cards
    const preferredOrder = [
      'Ingeniería Civil',
      'Ingeniería Eléctrica',
      'Ingeniería Industrial',
      'Arquitectura',
      'Sistemas Informáticos',
      'Química y Alimentos',
      'Ingeniería Mecánica'
    ];

    const categories: string[] = [];
    const data: number[] = [];

    preferredOrder.forEach(nombre => {
      categories.push(nombre);
      data.push(this.facultyCountsMap[nombre] || 0);
    });

    this.chartOptionsBarSimple = {
      ...this.chartOptionsBarSimple,
      series: [{ name: 'Consultas', data }],
      xaxis: { ...(this.chartOptionsBarSimple.xaxis || {}), categories },
      title: { text: 'Citas por escuela (Mes actual)' }
    };
  }

  // Función para estudiante de citas pendientes vs atendidas por mes en el año actual
    private updatePatientAppointmentsChart(data: any[]): void {
      const meses = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
      ];

      const atendidas = Array(12).fill(0);
      const pendientes = Array(12).fill(0);

      data.forEach(item => {
        const index = item.mes - 1;
        atendidas[index] = item.citas_atendidas || 0;
        pendientes[index] = item.citas_pendientes || 0;
      });

      this.chartOptionsBarEstudiante = {
        ...this.chartOptionsBarEstudiante,
        series: [
          { name: 'Citas atendidas', data: atendidas, color: '#00E396' },
          { name: 'Citas pendientes', data: pendientes, color: '#FF4560' }
        ],
        xaxis: { ...(this.chartOptionsBarEstudiante?.xaxis || {}), categories: meses }
      };
    }
  
    // Función para FUNCIONARIO de citas pendientes vs atendidas por mes en el año actual
    private updateFuncionarioAppointmentsChart(data: any[]): void {
      const meses = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
      ];

      const atendidas = Array(12).fill(0);
      const pendientes = Array(12).fill(0);

      data.forEach(item => {
        const index = item.mes - 1;
        atendidas[index] = item.citas_atendidas || 0;
        pendientes[index] = item.citas_pendientes || 0;
      });

      this.chartOptionsBarFuncionario = {
        ...this.chartOptionsBarFuncionario,
        series: [
          { name: 'Citas atendidas', data: atendidas, color: '#00E396' },
          { name: 'Citas pendientes', data: pendientes, color: '#FF4560' }
        ],
        xaxis: { ...(this.chartOptionsBarFuncionario?.xaxis || {}), categories: meses }
      };
    }

  //Función para actualizar el gráfico de citas por mes
  private updateAppointmentsByMonthChart(data: any[] = []): void {
  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // inicializa siempre con 0
  const seriesData = Array(12).fill(0);

  if (Array.isArray(data)) {
    data.forEach(item => {
      if (item && typeof item.mes_num === 'number' && item.mes_num >= 1 && item.mes_num <= 12) {
        const index = item.mes_num - 1;
        seriesData[index] = item.total_citas ?? 0; // usa 0 si es null/undefined
      }
    });
  }

  this.chartOptionsBarArea = {
    series: [
      {
        name: "Total de citas atendidas",
        data: seriesData
      }
    ],
    chart: {
      height: 400,
      type: "area",
    },
    title: {
      text: "Frecuencia de citas por mes"
    },
    xaxis: {
      categories: meses
    }
  };
}


  // Función para actualizar el gráfico de citas atendidas por mes para psicologo por modalidad
  // Gráfico de barras para citas por modalidad (psicólogos)
private updateModalityBarFromAPI(rows: ModalityRow[]): void {
    // 🔹 Filtrar filas que no queremos (ej: "AMBAS")
    const filtered = (rows || []).filter(r => {
      const val = (r.modalidad || "").trim().toUpperCase();
      return val !== "AMBAS";   // 👈 descarta AMBAS
    });

    if (filtered.length === 0) {
      // Cuando no hay datos después de filtrar
      this.chartOptionsBarHorizontalmodalidad = {
        series: [],
        chart: {
          type: 'bar',
          height: 200,
          toolbar: { show: false }
        },
        noData: {
          text: "NO HAY DATOS",
          align: 'center',
          verticalAlign: 'middle',
          style: {
            color: '#999999',
            fontSize: '16px',
            fontFamily: 'Arial'
          }
        }
      };
      return;
    }

    // Ordenamiento (presencial primero, luego en línea)
    const rank = (s: string) => {
      const k = s.trim().toLowerCase();
      if (k === 'presencial') return 0;
      if (k === 'en línea' || k === 'en linea' || k === 'online') return 1;
      return 2;
    };
    const sorted = [...filtered].sort((a, b) => {
      const ra = rank(a.modalidad), rb = rank(b.modalidad);
      return ra !== rb ? ra - rb : a.modalidad.localeCompare(b.modalidad);
    });

    const categories = sorted.map(r => r.modalidad);
    const data = sorted.map(r => Number(r.total_citas) || 0);

    // Colores
    const colorMap: Record<string, string> = {
      PRESENCIAL: '#008FFB',
      EN_LINEA: '#FEB019',
      'EN LÍNEA': '#FEB019'
    };

    this.chartOptionsBarHorizontalmodalidad = {
      series: [{ name: "Consultas", data }],
      chart: {
        type: 'bar',
        height: 200,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          horizontal: true,
          columnWidth: "55%",
          endingShape: "rounded"
        }
      },
      dataLabels: { enabled: true },
      colors: categories.map(lbl => colorMap[(lbl || '').toUpperCase().trim()] ?? '#9E9E9E'),
      xaxis: { categories },
      title: { text: "Citas por modalidad", align: 'center' },
      legend: { show: false },
      noData: {
        text: "NO HAY DATOS",
        align: 'center',
        verticalAlign: 'middle',
        style: { color: '#999999', fontSize: '16px', fontFamily: 'Arial' }
      }
    };
  }


  // Función para actualizar el gráfico de género de pacientes para psicologo
  private updateGenderPieFromAPI(g?: { male: number; female: number } | null): void {
    const male = g?.male ?? 0;
    const female = g?.female ?? 0;

    this.chartOptionsBarHorizontal = {
      series: [{
        name: "Pacientes",
        data: [male, female]
      }],
      chart: {
        type: "bar",
        height: 200,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: { horizontal: true }
      },
      title: { text: "Pacientes por género" },
      xaxis: { categories: ["Masculino", "Femenino"] },
      colors: ['#2E37A4', '#E91E63'],
      dataLabels: { enabled: true },
      grid: { show: true }
    };
  }

  //24/01/2026 TOTAL DE CITAS DEL MES ACTUAL POR CADA ESCUELA DE LA FACULTAD
  // Método para actualizar los contadores de citas por escuela
  private updateFacultyCountsFromAllAppointments(
    rows: Array<{ escuela_nombre: string; total_citas: number }> = []
  ): void {
    // Inicializa todos los contadores en 0
    this.civilCount = 0;
    this.electricaCount = 0;
    this.industrialCount = 0;
    this.arquitecturaCount = 0;
    this.sistemasCount = 0;
    this.quimicaCount = 0;
    this.mecanicaCount = 0;

    // Mapea los nombres de escuelas de la BD a tus variables
    rows.forEach(row => {
      const escuela = (row.escuela_nombre || '').trim().toUpperCase();
      const total = Number(row.total_citas) || 0;

      if (escuela.includes('INGENIERÍA CIVIL') || escuela.includes('INGENIERIA CIVIL') || escuela === 'CIVIL') {
        this.civilCount = total;
      } else if (escuela.includes('INGENIERÍA ELÉCTRICA') || escuela.includes('INGENIERIA ELECTRICA') || escuela === 'ELECTRICA') {
        this.electricaCount = total;
      } else if (escuela.includes('INGENIERÍA INDUSTRIAL') || escuela.includes('INGENIERIA INDUSTRIAL') || escuela === 'INDUSTRIAL') {
        this.industrialCount = total;
      } else if (escuela.includes('ARQUITECTURA')) {
        this.arquitecturaCount = total;
      } else if (escuela.includes('SISTEMAS INFORMÁTICOS') || escuela.includes('SISTEMAS INFORMATICOS') || escuela.includes('INFORMÁTICA') || escuela.includes('INFORMATICA')) {
        this.sistemasCount = total;
      } else if (escuela.includes('QUÍMICA') || escuela.includes('QUIMICA') || escuela.includes('ALIMENTOS')) {
        this.quimicaCount = total;
      } else if (escuela.includes('INGENIERÍA MECÁNICA') || escuela.includes('INGENIERIA MECANICA') || escuela === 'MECANICA') {
        this.mecanicaCount = total;
      }
    });

    // También actualiza el mapa para las cajas
    this.updateFacultyCountsMap(rows);
  }

  private updateFacultyCountsMap(
    rows: Array<{ escuela_nombre: string; total_citas: number }> = []
  ): void {
    // Inicializa el mapa con todas las escuelas en 0
    this.facultyCountsMap = {
      'Ingeniería Civil': 0,
      'Ingeniería Eléctrica': 0,
      'Ingeniería Industrial': 0,
      'Arquitectura': 0,
      'Sistemas Informáticos': 0,
      'Química y Alimentos': 0,
      'Ingeniería Mecánica': 0
    };

    rows.forEach(row => {
      const escuela = row.escuela_nombre || '';
      const normalized = this.normalizeSchoolNameForCards(escuela);
      if (normalized && this.facultyCountsMap.hasOwnProperty(normalized)) {
        this.facultyCountsMap[normalized] = Number(row.total_citas) || 0;
      }
    });
  }

  // Método específico para normalizar nombres para las cajas
  private normalizeSchoolNameForCards(raw: string): string {
    if (!raw) return '';
    const clean = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

    const map: Record<string, string> = {
      'INGENIERIA CIVIL': 'Ingeniería Civil',
      'INGENIERIA ELECTRICA': 'Ingeniería Eléctrica',
      'INGENIERIA INDUSTRIAL': 'Ingeniería Industrial',
      'ARQUITECTURA': 'Arquitectura',
      'SISTEMAS INFORMATICOS': 'Sistemas Informáticos',
      'INGENIERIA DE SISTEMAS INFORMATICOS': 'Sistemas Informáticos',
      'INGENIERIA EN SISTEMAS INFORMATICOS': 'Sistemas Informáticos',
      'QUIMICA Y ALIMENTOS': 'Química y Alimentos',
      'INGENIERIA MECANICA': 'Ingeniería Mecánica',
      'CIVIL': 'Ingeniería Civil',
      'ELECTRICA': 'Ingeniería Eléctrica',
      'INDUSTRIAL': 'Ingeniería Industrial',
      'SISTEMAS': 'Sistemas Informáticos',
      'INFORMATICA': 'Sistemas Informáticos',
      'QUIMICA': 'Química y Alimentos',
      'MECANICA': 'Ingeniería Mecánica'
    };

    // Busca coincidencias parciales
    for (const key in map) {
      if (clean.includes(key) || key.includes(clean)) {
        return map[key];
      }
    }

    return ''; // Si no coincide con ninguna, retorna vacío
  }

  // Método para obtener el valor de una variable por nombre (para evitar el error TypeScript)
  getVariableValue(variableName: string): number {
    switch(variableName) {
      case 'civilCount': return this.civilCount;
      case 'electricaCount': return this.electricaCount;
      case 'industrialCount': return this.industrialCount;
      case 'arquitecturaCount': return this.arquitecturaCount;
      case 'sistemasCount': return this.sistemasCount;
      case 'quimicaCount': return this.quimicaCount;
      case 'mecanicaCount': return this.mecanicaCount;
      default: return 0;
    }
  }

  // Gráfico 4: Gráfico de areas para frecuencia de pacientes atendidos por mes
  public chartOptionsBarArea: Partial<ChartOptions> = {
    series: [{ name: "Mes de atención", data: [] }],
    chart: { height: 400, type: "area" },
    title: { text: "Frecuencia de citas por mes" },
    xaxis: { categories: [] }
  };

  // Gráfico 5: Gráfico de áreas para citas por mes (estudiante)
  public chartOptionsBarAreaEstudiante: Partial<ChartOptions> = {
    series: [],
    chart: { height: 400, type: "area" },
    title: { text: "Citas por mes (estudiante)" },
    xaxis: { categories: [] }
  };

  //SECCIÓN PARA LAS GRÁFICAS DEL ROL DE PSICOLOGO 06.08.2025
  //Gráfico de barras agrupadas para citas atendidas y pendientes por mes
  public chartOptionsBarGrouped: Partial<ChartOptions> = {
    series: [],
    chart: {
      type: "bar",
      height: 350
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        endingShape: "rounded"
      }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"]
    },
    xaxis: {
      categories: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", 
                  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
    },
    yaxis: {
      title: { text: "Total (citas)" }
    },
    fill: {
      opacity: 1
    },
    tooltip: {
      y: {
        formatter: (val: number) => val.toString()
      }
    },
    legend: {
      show: true,
      position: "top"
    }
  };


  // Gráfico de barras horizontales para pacientes masculinos y femeninos psicologo
  public chartOptionsPieGender: ChartOptionsPieGender = {
    series: [],
    labels: [],
    chart: { type: 'pie', width: 380 },
    responsive: [{ breakpoint: 480, options: { chart: { width: 200 }, legend: { position: 'bottom' } } }],
    colors: ['#E91E63', '#2E37A4'],
    legend: { position: 'right' },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${val.toFixed(1)}%`
    }
  };

  // Gráfico de pastel para pacientes por modalidad psicologo 06.08.2025
  public chartOptionsPieModality: ChartOptionsPie = {
    series: [],
    labels: [],
    chart: { type: 'pie', width: 380 },
    colors: ['#9362c1ff', '#0022e3ff'],
    title: { text: 'Modalidad de consultas', align: 'center', style: { fontSize: '16px' } },
    responsive: [{ breakpoint: 480, options: { chart: { width: 200 }, legend: { position: 'bottom' } } }]
  };

  //Gráfico de área para la frecuencia de citas por mes para psicologos 06.08.2025
  public chartOptionsAreaMeses: Partial<ChartOptionsAreaMeses> = {
    series: [
      { name: 'Total',      data: [] },
      { name: 'Atendidas',  data: [] },
      { name: 'Pendientes', data: [] },
    ],
    chart: {
      type: 'area',
      height: 350,
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth' },
    title:   { text: 'Citas por mes', align: 'left' },
    subtitle:{ text: 'Total / Atendidas / Pendientes', align: 'left' },
    //[labels] y [xaxis] se definen en el HTML
    labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
    xaxis:  { type: 'category', categories: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'] },
    yaxis:  { title: { text: 'Citas' }, opposite: false },
    legend: { position: 'top', horizontalAlign: 'left' },
  };

  // Grafico para estudiante de citas atendidas vs pendientes por mes en el año actual
  public chartOptionsBarEstudiante: Partial<ChartOptions> = {
    series: [
      { name: 'Citas atendidas', data: [] },
      { name: 'Citas pendientes', data: [] }
    ],
    annotations: { points: [] },
    chart: { height: 350, type: 'bar' },
    plotOptions: { bar: { columnWidth: '50%', endingShape: 'rounded' } },
    dataLabels: { enabled: false },
    stroke: { width: 2 },
    grid: { row: { colors: ['#fff', '#f2f2f2'] } },
    xaxis: {
      categories: [
        'Enero','Febrero','Marzo','Abril','Mayo','Junio',
        'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
      ],
      tickPlacement: 'on',
      labels: { rotate: -45 }
    },
    yaxis: { title: { text: 'Citas' } },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'horizontal',
        shadeIntensity: 0.25,
        inverseColors: true,
        opacityFrom: 0.85,
        opacityTo: 0.85,
        stops: [50, 0, 100]
      }
    }
  };

  //función para actualizar el gráfico de citas por modalidad (presencial y en línea)
    public chartOptionsBarFuncionario: Partial<ChartOptions> = {
    series: [
      { name: 'Citas atendidas', data: [] },
      { name: 'Citas pendientes', data: [] }
    ],
    annotations: { points: [] },
    chart: { height: 350, type: 'bar' },
    plotOptions: { bar: { columnWidth: '50%', endingShape: 'rounded' } },
    dataLabels: { enabled: false },
    stroke: { width: 2 },
    grid: { row: { colors: ['#fff', '#f2f2f2'] } },
    xaxis: {
      categories: [
        'Enero','Febrero','Marzo','Abril','Mayo','Junio',
        'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
      ],
      tickPlacement: 'on',
      labels: { rotate: -45 }
    },
    yaxis: { title: { text: 'Citas' } },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'horizontal',
        shadeIntensity: 0.25,
        inverseColors: true,
        opacityFrom: 0.85,
        opacityTo: 0.85,
        stops: [50, 0, 100]
      }
    }
  };
};