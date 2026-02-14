import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { ChatDrawerComponent } from './components/chat-drawer/chat-drawer.component';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';
import { ChatInputComponent } from './components/chat-input/chat-input.component';
import { ChatCompletedComponent } from './components/chat-completed/chat-completed.component';
import { CheckinListComponent } from './pages/checkin-list/checkin-list.component';
import { CheckinDetailComponent } from './pages/checkin-detail/checkin-detail.component';
import { ChatPageComponent } from './pages/chat-page/chat-page.component';

@NgModule({
  declarations: [
    ChatDrawerComponent,
    ChatMessageComponent,
    ChatInputComponent,
    ChatCompletedComponent,
    CheckinListComponent,
    CheckinDetailComponent,
    ChatPageComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    RouterModule
  ],
  exports: [
    ChatDrawerComponent,
    CheckinListComponent,
    CheckinDetailComponent
  ]
})
export class EmotionalSupportModule { }
