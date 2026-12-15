$(document).ready(function () {
  // add toggle functionality to abstract, award and bibtex buttons:
  // open the clicked panel, close the others, and keep aria-expanded in sync
  ["abstract", "award", "bibtex"].forEach(function (kind) {
    $(".links button." + kind).click(function () {
      var entry = $(this).parent().parent();
      ["abstract", "award", "bibtex"].forEach(function (other) {
        var panel = entry.find("div." + other + ".hidden");
        var open = other === kind ? !panel.hasClass("open") : false;
        panel.toggleClass("open", open);
        entry.find(".links button." + other).attr("aria-expanded", open ? "true" : "false");
      });
    });
  });
  $("a, .links button").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
