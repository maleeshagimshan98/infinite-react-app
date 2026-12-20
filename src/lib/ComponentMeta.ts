/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

/**
 *
 */

type ComponentMetaData = {
  isDataLoading: boolean;
};

class ComponentMeta {
  _meta: ComponentMetaData = {
    isDataLoading: false,
  };

  constructor() {}

  /**
   * Getter method for accessing the meta object
   *
   * @return {Object}
   */
  get meta(): ComponentMetaData {
    return this._meta;
  }

  /**
   * Setter method for accessing the meta object
   *
   * @throws {Error}
   */
  set meta(_val: ComponentMetaData) {
    throw new Error(`Error:ComponentMeta - cannot set the meta property`);
  }

  /**
   * Set the isDataLoading value
   *
   * @param {Boolean} val - true/false
   * @throws {Error}
   */
  _setDataLoading(val: boolean): void {
    if (typeof val !== 'boolean') {
      throw new Error(`Error:ComponentMeta - _meta.isDataLoading must be a Boolean. ${val} passed.`);
    }
    this._meta.isDataLoading = val;
  }

  /**
   * Returns true if _meta.isDataLoading is true
   *
   * @returns {Boolean}
   */
  isDataLoading(): boolean {
    return this._meta.isDataLoading;
  }

  /**
   * Toggle data loading state
   *
   * @returns {void} void
   */
  toggleDataLoadingState(): void {
    if (this.isDataLoading()) {
      this._setDataLoading(false);
    } else {
      this._setDataLoading(true);
    }
  }

  /**
   * Call a callback function while setting the data loading state properly while the data is loading
   *
   * @param {Function} callback
   * @returns {<Promise}
   */
  async callApi<T>(callback: () => T | Promise<T>): Promise<T> {
    //... TODO - rename the method to improve the clarity
    if (typeof callback !== 'function') {
      throw new Error(`Error:ComponentMeta - callback passed to the switchDataLoading is not a function`);
    }
    try {
      this._setDataLoading(true);
      const res = await callback();
      this._setDataLoading(false);
      return res;
    } catch (error) {
      this._setDataLoading(false);
      throw error;
    }
  }
}

export default ComponentMeta;
