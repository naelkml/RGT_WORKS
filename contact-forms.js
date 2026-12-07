(() => {
  const recipient = 'rgt.works@outlook.fr';
  const fallbackMakes = [
    'Acura','Alfa Romeo','Alpine','Aston Martin','Audi','Bentley','BMW','Bugatti','Buick','BYD','Cadillac','Caterham','Chery','Chevrolet','Chrysler','Citroën','Cupra','Dacia','Daewoo','Daihatsu','Dodge','DS Automobiles','Ferrari','Fiat','Fisker','Ford','Genesis','GMC','Great Wall','Honda','Hummer','Hyundai','Infiniti','Isuzu','Jaguar','Jeep','Kia','Koenigsegg','Lamborghini','Lancia','Land Rover','Lexus','Lincoln','Lotus','Lucid','Mahindra','Maserati','Mazda','McLaren','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','Opel','Pagani','Peugeot','Polestar','Pontiac','Porsche','RAM','Renault','Rimac','Rivian','Rolls-Royce','Rover','Saab','SEAT','Škoda','Smart','Subaru','Suzuki','Tesla','Toyota','Vauxhall','Volkswagen','Volvo','Wiesmann','XPeng'
  ];

  const clean = value => value.trim().replace(/\s+/g, ' ');
  const encode = value => encodeURIComponent(value);

  document.querySelectorAll('[data-open-form]').forEach(button => {
    button.addEventListener('click', () => {
      const formSection = document.getElementById(button.dataset.openForm);
      if (!formSection) return;
      formSection.hidden = false;
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formSection.querySelector('input:not([type="hidden"]),select,textarea')?.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('[data-close-form]').forEach(button => {
    button.addEventListener('click', () => {
      const section = button.closest('.contact-form-wrap');
      if (section) section.hidden = true;
    });
  });

  const importMake = document.getElementById('importMake');
  const importOtherMake = document.getElementById('importOtherMake');
  const importModel = document.getElementById('importModel');
  const modelOptions = document.getElementById('importModelOptions');
  const makeStatus = document.querySelector('[data-make-status]');
  const modelStatus = document.querySelector('[data-model-status]');

  function setMakeOptions(makes, message) {
    importMake.replaceChildren(new Option('Sélectionnez une marque', ''));
    [...new Set(makes)].sort((a, b) => a.localeCompare(b, 'fr')).forEach(make => {
      importMake.add(new Option(make, make));
    });
    importMake.add(new Option('Autre marque (à préciser)', '__other__'));
    makeStatus.textContent = message;
  }

  if (importMake) {
    setMakeOptions(fallbackMakes, 'Liste de secours affichée. Les modèles peuvent être saisis librement si besoin.');
    fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/car?format=json')
      .then(response => {
        if (!response.ok) throw new Error('Catalogue indisponible');
        return response.json();
      })
      .then(data => {
        const makes = (data.Results || []).map(item => item.MakeName).filter(Boolean);
        if (makes.length) setMakeOptions(makes, 'Marques chargées depuis le catalogue automobile public.');
      })
      .catch(() => {
        makeStatus.textContent = 'Catalogue indisponible pour le moment : choisissez une marque dans la liste ou « Autre marque ». ';
      });

    importMake.addEventListener('change', async () => {
      modelOptions.replaceChildren();
      importModel.value = '';
      importOtherMake.hidden = importMake.value !== '__other__';
      importOtherMake.required = importMake.value === '__other__';
      if (!importMake.value) {
        importModel.placeholder = 'Choisissez une marque d’abord';
        modelStatus.textContent = 'Vous pouvez saisir un modèle absent de la liste.';
        return;
      }
      if (importMake.value === '__other__') {
        importModel.placeholder = 'Saisissez le modèle';
        modelStatus.textContent = 'Saisissez le modèle recherché.';
        return;
      }
      importModel.placeholder = 'Chargement des modèles…';
      modelStatus.textContent = 'Recherche des modèles de ' + importMake.value + '…';
      try {
        const response = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/' + encode(importMake.value) + '?format=json');
        if (!response.ok) throw new Error('Catalogue indisponible');
        const data = await response.json();
        const models = [...new Set((data.Results || []).map(item => item.Model_Name).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
        models.forEach(model => modelOptions.add(new Option(model, model)));
        modelStatus.textContent = models.length ? 'Liste des modèles chargée. Vous pouvez aussi saisir un autre modèle.' : 'Aucun modèle listé : saisissez le modèle recherché.';
      } catch {
        modelStatus.textContent = 'Liste des modèles indisponible : saisissez le modèle recherché.';
      }
      importModel.placeholder = 'Choisissez ou saisissez un modèle';
    });
    formResetForImport();
  }

  function formResetForImport() {
    const form = document.querySelector('.rgt-contact-form[data-form-kind="import"]');
    form?.addEventListener('reset', () => {
      importOtherMake.hidden = true;
      importOtherMake.required = false;
      importModel.placeholder = 'Choisissez une marque d’abord';
      modelOptions.replaceChildren();
    });
  }

  document.querySelectorAll('input[name="Position du volant - choix"]').forEach(input => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const allChoices = [...document.querySelectorAll('input[name="Position du volant - choix"]')];
      if (input.value === 'Les deux') allChoices.filter(choice => choice !== input).forEach(choice => { choice.checked = false; });
      else allChoices.find(choice => choice.value === 'Les deux').checked = false;
      document.querySelector('[data-steering-status]')?.classList.remove('text-warning');
      document.querySelector('[data-steering-status]')?.replaceChildren();
    });
  });

  document.querySelectorAll('.rgt-contact-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      const data = new FormData(form);
      let subject;
      let body;
      const checked = [...form.querySelectorAll('input[name="Position du volant - choix"]:checked')];

      if (form.dataset.formKind === 'import') {
        if (!checked.length) {
          const steeringStatus = form.querySelector('[data-steering-status]');
          steeringStatus.textContent = 'Choisissez RHD, LHD ou « Les deux ». ';
          steeringStatus.classList.add('text-warning');
          return;
        }
        form.querySelector('[data-steering-status]').textContent = '';
      }

      if (form.dataset.formKind === 'import') {
        const makeSelect = form.querySelector('[name="Marque"]');
        const otherMake = form.querySelector('[name="Précision de la marque"]');
        const make = makeSelect.value === '__other__' ? clean(otherMake.value) : clean(makeSelect.value);
        const model = clean(form.querySelector('[name="Modèle"]').value);
        const steering = checked.length === 2 || checked[0].value === 'Les deux'
          ? 'Les deux (RHD et LHD)'
          : checked.map(input => input.value).join(', ');
        const fields = [
          ['Nom et prénom', data.get('Nom et prénom')],
          ['E-mail', data.get('email')],
          ['Marque', make],
          ['Modèle', model],
          ['Période souhaitée', data.get('Période souhaitée')],
          ['Kilométrage souhaité', data.get('Kilométrage souhaité')],
          ['Budget souhaité', clean(data.get('Budget souhaité') || '') || 'Non renseigné'],
          ['Position du volant', steering],
          ['Description complémentaire', clean(data.get('Description complémentaire') || '') || 'Non renseignée']
        ];
        subject = 'IMPORT ' + make + ' ' + model;
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      } else if (form.dataset.formKind === 'repair') {
        const photos = [...(form.querySelector('[name="Photo de la carte grise"]')?.files || [])];
        const fields = [
          ['Nom', data.get('Nom')],
          ['Prénom', data.get('Prénom')],
          ['E-mail', data.get('email')],
          ['Téléphone', clean(data.get('Téléphone') || '') || 'Non renseigné'],
          ['Marque', data.get('Marque')],
          ['Modèle', data.get('Modèle')],
          ['Année', data.get('Année')],
          ['Immatriculation', data.get('Immatriculation')],
          ['Travaux souhaités', data.get('Travaux souhaités')],
          ['Photo(s) de la carte grise', photos.length ? photos.map(file => file.name).join(', ') + ' — à joindre manuellement au brouillon' : 'Non jointe']
        ];
        subject = 'DEVIS / REPARATIONS ' + clean(data.get('Marque')) + ' ' + clean(data.get('Modèle'));
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      } else {
        const fields = [
          ['Nom', data.get('Nom')],
          ['Prénom', data.get('Prénom')],
          ['Marque', data.get('Marque')],
          ['Modèle', data.get('Modèle')],
          ['Année', data.get('Année')],
          ['Immatriculation', data.get('Immatriculation')],
          ['Modifications souhaitées', data.get('Modifications souhaitées')]
        ];
        subject = 'CUSTOM ' + clean(data.get('Marque')) + ' ' + clean(data.get('Modèle'));
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      }

      feedback.className = 'form-feedback mt-3 mb-0';
      const photoSelected = form.dataset.formKind === 'repair' && form.querySelector('[name="Photo de la carte grise"]')?.files.length;
      feedback.textContent = photoSelected
        ? 'Votre messagerie va s’ouvrir avec la demande préremplie. Ajoutez la photo sélectionnée en pièce jointe, puis appuyez sur « Envoyer ». '
        : 'Votre messagerie va s’ouvrir avec la demande préremplie. Vérifiez le message puis appuyez sur « Envoyer ». ';
      feedback.classList.add('is-success');
      const mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailto;
      fallbackLink.className = 'text-white d-inline-block mt-2';
      fallbackLink.textContent = 'Si votre messagerie ne s’ouvre pas, cliquez ici.';
      feedback.append(document.createElement('br'), fallbackLink);
      window.location.href = mailto;
    });
  });
})();
