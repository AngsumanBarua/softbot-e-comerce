import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.css']
})
export class EmptyStateComponent {
  @Input() icon: string = '📭';
  @Input() title: string = 'Nothing here yet';
  @Input() subtitle: string = '';
  @Input() actionLabel: string = '';
  @Output() actionClick = new EventEmitter<void>();
}
