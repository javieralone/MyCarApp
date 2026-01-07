# Introduction
This  Angular Project is the frontend part of this project: Project description!

 # URL Web
- [Development](#)
- [Testing](#)
- [Production](#)


# Installation

Run the following command to install all dependencies

```
npm install
```

If you have an old version installed, you might want to do a clean install by removing `node_modules` directory first with:

```
npm ci
```

# Literature

- [Angular Style Guide Best Practices](https://medium.com/@rajaramtt/angular-style-guide-best-practices-e7ec08ad3226)

# Development

## IDE

We recommend using `Visual Studio Code` as IDE for Angular development.
Please see our [Angular Essentials](https://marketplace.visualstudio.com/items) extension pack to develop Angular apps on the APP-NAME Tool.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4402`.
# Local
To run the application with the local Configurations, use the  command below
Run `ng serve -c local` for a dev server. Navigate to `http://localhost:4402`.

### Running different configs

- More details To be added later

## Change ApiUrl in Docker Container

For different customer environments the apiUrl can be changed by modifying the `/assets/config/api.config.json` 
 More details To be added later

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests to be added

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests to be added

## Code Structure
![image.png](https://dev.azure.com/formeldgroup/7aefea65-16f9-40e5-a25f-cfbad39fc71f/_apis/git/repositories/cffb43d0-c434-4820-a875-75534817198b/Items?path=/.attachments/image-ec6d3633-6118-481e-bc21-ba5f463f7f29.png&download=false&resolveLfs=true&%24format=octetStream&api-version=5.0-preview.1&sanitize=true&versionDescriptor.version=wikiMaster)


### Component Naming

The component name should have the full context, e.g. `app-name-home.component.ts`.
However, if the component is stacked as a sub-component the directory should only have the latest context to prevent too long paths, e.g. `/navigation/details/app-name-detail.component.ts` as example

### Core

### Modules

### Shared


## Code Guidelines

### Styling components
 - More details To be added later
#### SCSS Variables

Please use available SCSS variables in the `Styles/_var.scss` by importing it into your component SCSS file:
`@use 'var';`

#### Color Palettes 

The following color palettes should be used for styling:
- More details To be added later


#### Dark-Mode
- More details To be added later
#### Updating PrimeNG Icons

We use the PrimeNG Icons in the app.
Please have a look [here](https://primeng.org/icons) which icons are available.
The icon library is updated regularly. Whenever use notice that an icon is not working, it might be necessary to update the Icon Font.

### Observables

#### Prefer "Async" Pipeline

If your data are only provided within the template and not used in your ts-file, please copy the observable from your service e.g. onInit:
`myData$ = myService.getData()`

Then use the "async" pipeline within your template. Angular will take care of subscribing and unsubscribing.
`<div [data]="myData$ | async">`

Please keep in mind that an API call will be triggered for each Async Pipeline within your template. If the subscribed data are used in multiple spots within in your template, use the "as variable" syntax:
`@if(myData$ | async; as myData){{{ myData.name }} {{ myData.description }}}`

More Details to Async Best Practice: [Medium Article](https://medium.com/better-programming/let-angular-manage-your-rxjs-subscriptions-better-9243073e94b0)

### FormsModule vs. ReactiveFormsModule

Please use only _ReactiveFormsModule_! It is more flexible and powerful than FormsModule. To decrease bundle size, it should be only the ReactiveFormsModule imported throughout the whole app.

### Module Import Treeshaking

Please import only the modules within your modules that are really needed. Please avoid convenience "all-in-one" imports like "AngularMaterialModule". This is important to decrease bundle size.

### Custom Form Controls

[Using ControlValueAccessor to Create Custom Form Controls in Angular](https://alligator.io/angular/custom-form-control)

### Injecting API URL

Please do not import the _environment.ts_ file in each service. Instead use the apiUrl in the globally, static defined AppConfig Class as followed:

```ts
import { AppConfig } from 'app/app.config';

export class UserService {
  static readonly USER_ENDPOINT: string = '/users';

  constructor(
    private readonly http: HttpClient,
  ) {}

  /**
   * Pulls Users list from backend
   */
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(AppConfig.apiUrl +UserService.USER_ENDPOINT);
  }
}
```
