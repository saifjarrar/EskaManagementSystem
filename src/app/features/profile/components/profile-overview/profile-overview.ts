import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { ProfileService } from '../../services/profile.service';
import { UserProfile } from '../../models/user-profile.model';

@Component({
 selector:'app-profile-overview',standalone:true,imports:[MatCardModule],
 templateUrl:'./profile-overview.html',styleUrl:'./profile-overview.css',
 changeDetection:ChangeDetectionStrategy.OnPush,
})
export class ProfileOverview {
 private readonly profileService=inject(ProfileService);
 readonly profile=signal<UserProfile|null>(null);
 readonly isLoading=signal(true);
 readonly errorMessage=signal('');
 constructor(){this.loadProfile();}
 private loadProfile():void{
  this.profileService.getMyProfile().pipe(finalize(()=>this.isLoading.set(false))).subscribe({
   next:profile=>this.profile.set(profile),
   error:(error:HttpErrorResponse)=>this.errorMessage.set(error.error?.message??'Unable to load your profile. Please try again.'),
  });
 }
}