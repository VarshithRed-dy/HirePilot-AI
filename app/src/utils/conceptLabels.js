const CONCEPT_LABELS = {
    internal_docker_network: 'Internal Docker Network',
    service_discovery: 'Service Discovery by Service Name',
    database_hostname: 'Database Service Hostname',
    localhost_vs_container: 'Localhost vs Container Hostname',
    startup_dependency: 'Startup Dependencies and Health Checks',
  };
  
  export function humanizeConcept(value = '') {
    const key = String(value || '').trim();
  
    if (CONCEPT_LABELS[key]) {
      return CONCEPT_LABELS[key];
    }
  
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }