import { Component, ViewChild } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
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
};

interface data {
  value: string ;
}

// Gráfico de pastel para pacientes por modalidad para psicologos 06.08.2025
export type ChartOptionsPie = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: any;
  responsive: ApexResponsive[];
  colors: string[];
  title: ApexTitleSubtitle;
};

// Gráfico de barras para pacientes por facultades para psicologos 06.08.2025
export type ChartOptionsFacultades = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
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

  constructor(public data : DataService,public dashboardService: DashboardService,) {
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
  }

  ngOnInit(): void {
    this.user = this.dashboardService.authService.user;
    if (this.user.roles.includes("Super-Admin") || this.user.permissions.includes("admin_dashboard")) {
      this.dashboardService.dashboardAdmin({}).subscribe((resp: any) => {
        //this.appointments = resp.appointments.data;
        console.log(resp);
        
        this.num_appointments_current = resp.num_appointments_current;
        this.updateModalityChart(resp.modality_stats);
        this.updateAppointmentsByMonthChart(resp.appointments_by_month_real);
        this.updateAppointmentsByFacultyChart(resp.appointments_by_faculty);

        if (resp.gender_stats) {
          this.updateGenderChart(resp.gender_stats);
        }
      });
      this.dashboardAdminYear();
    }

            //DATOS PARA EL PACIENTE (ESTUDIANTE)
      this.user = this.dashboardService.authService.user;
        if (this.user.roles.includes("Estudiante") || this.user.permissions.includes("patient_dashboard")) {
          this.dashboardService.dashboardPaciente().subscribe((resp: any) => {
            console.log("Datos de estudiante:", resp);
            this.updatePatientAppointmentsChart(resp.appointments_stats);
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

  dashboardAdminYear(){

    let data = {
      year: this.selectedValue,
    }
    this.query_income_year = null;
    this.dashboardService.dashboardAdminYear(data).subscribe((resp:any) => {
      console.log(resp);

      // START
      this.query_patient_by_genders = resp.query_patient_by_genders;

      let data_male:any = [];
      let data_female:any = [];
      this.query_patient_by_genders.forEach((item:any) => {
        data_male.push(item.hombre);
        data_female.push(item.mujer);
      });

      let Patient_by_Genders = [
        {
          name: 'Male',
          color: '#2E37A4',
          data: data_male,
        },
        {
          name: 'Female',
          color: '#00D3C7',
          data: data_female,
        },
      ];
      this.chartOptionsOne.series = Patient_by_Genders;
      // END

      // START
      this.query_patients_speciality = resp.query_patients_speciality;

      let labels_spe:any = [];
      let series_spe:any = [];
      this.query_patients_speciality.forEach((patients_special:any) => {
        labels_spe.push(patients_special.name);
        series_spe.push(patients_special.count);
      });

      this.chartOptionsTwo.labels = labels_spe;
      this.chartOptionsTwo.series = series_spe;
       // END

       this.query_patients_speciality_percentage = resp.query_patients_speciality_percentage;
      //  

      this.query_income_year = resp.query_income_year;
      let data_income:any = [];
      this.query_income_year.forEach((element:any) => {
        data_income.push(element.income);
      });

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
            data: data_income,
          },
        ],
        xaxis: {
          categories: resp.months_name,// ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        },
      };
    })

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

  public selectedYear(){
    console.log(this.selectedValue); 
    this.dashboardAdminYear();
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
      text: "Citas por Facultad (Mes actual)"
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

  // Función para actualizar el gráfico de citas por facultad
  /*private updateAppointmentsByFacultyChart(data: any[]): void {
    if (data && data.length > 0) {
      const facultyNames = data.map((f: any) => f.facultad);
      const facultyCounts = data.map((f: any) => f.total_citas);

      // Llenar el mapa para las cajas
      this.facultyCountsMap = {};
      data.forEach((item: any) => {
        this.facultyCountsMap[item.facultad] = item.total_citas;
      });

      this.chartOptionsBarSimple = {
        series: [
          {
            name: "Consultas",
            data: facultyCounts
          }
        ],
        chart: {
          height: 400,
          type: "bar"
        },
        title: {
          text: "Citas por Facultad (Mes actual)"
        },
        xaxis: {
          categories: facultyNames
        }
      };
    } else {
      this.facultyCountsMap = {};
      this.chartOptionsBarSimple = {
        series: [{ name: "Consultas", data: [] }],
        chart: { height: 400, type: "bar" },
        title: { text: "Citas por Facultad (Mes actual)" },
        xaxis: { categories: [] }
      };
    }
  }*/

    private updateAppointmentsByFacultyChart(data: any[]): void {
      this.facultyCountsMap = {};
      this.civilCount = this.electricaCount = this.industrialCount =
        this.arquitecturaCount = this.sistemasCount =
        this.quimicaCount = this.mecanicaCount = 0;

      if (data && data.length > 0) {
        const facultyNames = data.map((f: any) => f.facultad);
        const facultyCounts = data.map((f: any) => f.total_citas);

        data.forEach((item: any) => {
          console.log("FACULTAD RECIBIDA:", item.facultad);
          const facultad = item.facultad;
          const total = item.total_citas;
          this.facultyCountsMap[facultad] = total;

          switch (facultad) {
            case 'Ingeniería Civil':
              this.civilCount = total;
              break;
            case 'Ingeniería Eléctrica':
              this.electricaCount = total;
              break;
            case 'Ingeniería Industrial':
              this.industrialCount = total;
              break;
            case 'Arquitectura':
              this.arquitecturaCount = total;
              break;
            case 'Sistemas Informáticos':
              this.sistemasCount = total;
              break;
            case 'Química y Alimentos':
              this.quimicaCount = total;
              break;
            case 'Ingeniería Mecánica':
              this.mecanicaCount = total;
              break;
          }
        });

        this.chartOptionsBarSimple = {
          series: [{ name: "Consultas", data: facultyCounts }],
          chart: { height: 400, type: "bar" },
          title: { text: "Citas por Facultad (Mes actual)" },
          xaxis: { categories: facultyNames }
        };
      } else {
        this.chartOptionsBarSimple = {
          series: [{ name: "Consultas", data: [] }],
          chart: { height: 400, type: "bar" },
          title: { text: "Citas por Facultad (Mes actual)" },
          xaxis: { categories: [] }
        };
      }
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

      this.chartOptionsBarAreaEstudiante = {
        series: [
          {
            name: 'Citas atendidas',
            data: atendidas,
            color: '#00E396'
          },
          {
            name: 'Citas pendientes',
            data: pendientes,
            color: '#FF4560'
          }
        ],
        chart: {
          height: 400,
          type: 'area',
        },
        title: {
          text: 'Citas por mes (estudiante)'
        },
        xaxis: {
          categories: meses
        },
        legend: {
          show: true,
          position: 'top'
        },
        dataLabels: {
          enabled: false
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
        }
      };
    }


  //Función para actualizar el gráfico de citas por mes
  private updateAppointmentsByMonthChart(data: any[]): void {
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const seriesData = Array(12).fill(0);

    data.forEach(item => {
      const index = item.mes_num - 1;
      seriesData[index] = item.total_citas;
    });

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
        /*toolbar: {
          show: false // Descomentar si se desea ocultar la barra de herramientas
        }*/
      },
      title: {
        text: "Frecuencia de citas por mes"
      },
      xaxis: {
        categories: meses
      }
    };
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
    series: [
      {
        name: "Atendidas",
        data: [44, 55, 57, 56, 61, 58, 63, 60, 66, 98, 10, 55]
      },
      {
        name: "Pendientes",
        data: [76, 85, 101, 98, 87, 105, 91, 114, 94, 87, 43, 11]
      },
      /*{
        name: "Free Cash Flow",
        data: [35, 41, 36, 26, 45, 48, 52, 53, 41]
      }*/
    ],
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
      categories: [
        "Ene", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dic"
      ]
    },
    yaxis: {
      title: {
        text: "Total (citas)"
      }
    },
    fill: {
      opacity: 1
    },
    tooltip: {
      y: {
        formatter: function (val: number) {
          return "$ " + val + " thousands";
        }
      }
    },
    legend: {
      show: true,
      position: "top"
    }
  };

  // Gráfico de barras horizontales para pacientes masculinos y femeninos psicologo
  public chartOptionsPieGender: Partial<{
    series: ApexNonAxisChartSeries;
    chart: ApexChart;
    labels: any;
    responsive: ApexResponsive[];
  }> = {
    series: [55, 45], // Ejemplo: [femenino, masculino]
    labels: ['Femenino', 'Masculino'],
    chart: {
      type: 'pie',
      width: 380
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ]
  };

  // Gráfico de pastel para pacientes por modalidad psicologo 06.08.2025
  public chartOptionsPieModality: ChartOptionsPie = {
    series: [70, 30],
    labels: ['Presencial', 'En línea'],
    chart: {
      type: 'pie',
      width: 380
    },
    colors: ['#9362c1ff', '#0022e3ff'],
    title: {
      text: 'Modalidad de consultas',
      align: 'center',
      style: {
        fontSize: '16px'
      }
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ]
  };

  // gráfico de barras agrupadas para citas atendidas por facultad psicologo
  public chartOptionsBarFacultades: Partial<ChartOptionsFacultades> = {
    series: [
      {
        name: "Citas",
        data: [10, 25, 30, 15, 20, 11, 7] // valores de ejemplo
      }
    ],
    chart: {
      height: 350,
      type: "bar",
      toolbar: {
        show: false
      }
    },
    colors: ["#008FFB", "#00E396", "#FEB019", "#FF4560", "#775DD0", "#546E7A", "#26a69a"],
    plotOptions: {
      bar: {
        columnWidth: "45%",
        distributed: true
      }
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      show: false
    },
    grid: {
      show: false
    },
    xaxis: {
      categories: [
        "Ingeniería Civil",
        "Ingeniería Eléctrica",
        "Ingeniería Industrial",
        "Arquitectura",
        "Sistemas Informáticos",
        "Química y Alimentos",
        "Ingeniería Mecánica"
      ],
      labels: {
        style: {
          colors: ["#008FFB", "#00E396", "#FEB019", "#FF4560", "#775DD0", "#546E7A", "#26a69a"],
          fontSize: "12px"
        }
      }
    },
    yaxis: {
      title: {
        text: "Cantidad de citas"
      }
    }
  };

  //Gráfico de área para la frecuencia de citas por mes para psicologos 06.08.2025
  public chartOptionsAreaMeses: Partial<ChartOptionsAreaMeses> = {
    series: [
      {
        name: "Citas médicas",
        data: [10, 15, 12, 54, 25, 20, 30, 12, 14, 74, 15, 47] // valores de ejemplo por mes
      }
    ],
    chart: {
      type: "area",
      height: 350,
      zoom: {
        enabled: false
      }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: "smooth"
    },
    title: {
      text: "Citas médicas por mes",
      align: "left"
    },
    subtitle: {
      text: "Estadística mensual",
      align: "left"
    },
    labels: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    xaxis: {
      type: "category"
    },
    yaxis: {
      opposite: false
    },
    legend: {
      horizontalAlign: "left"
    }
  };

};
  

