import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TokenService } from '../../../../core/services/token.service';

@Component({
 selector:'app-dashboard-overview',standalone:true,imports:[RouterLink],
 templateUrl:'./dashboard-overview.html',styleUrl:'./dashboard-overview.css',
 changeDetection:ChangeDetectionStrategy.OnPush,
})
export class DashboardOverview {
 private readonly tokenService=inject(TokenService);
 private readonly user=this.tokenService.currentUser;
 readonly displayName=computed(()=>this.user()?.name?.trim()||'there');
 readonly roleLabel=computed(()=>this.user()?.role??'User');
 readonly workspaceItems=computed(()=>{
  const role=this.user()?.role;
  const items=[
   {title:'Users',description:'View and manage the people in your organization.',icon:'👥',route:'/users',roles:['ESKA','Admin']},
   {title:'Groups',description:'Organize users into groups and manage memberships.',icon:'◫',route:'/groups',roles:['ESKA']},
   {title:'Companies',description:'Manage the companies registered in the system.',icon:'▦',route:'/companies',roles:['ESKA']},
   {title:'Reports',description:'Review system reports and management information.',icon:'▤',route:'/reports',roles:['ESKA']},
  ];
  return items.filter(item=>role&&item.roles.includes(role));
 });
}