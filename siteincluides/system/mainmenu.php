<?php
defined('DACCESS') or die('Restricted access!');

/**
 * OPENSHOP FRAMEWORK - THE VIRTIOZO NAVIGATION ENGINE
 *
 * 1. Hybrid Rendering: Automatically switches between Standard Dropdown and Mega Menu.
 * 2. IQ 185 Cache: High-performance disk-based serialization with language support.
 * 3. SEO Alias Mapping: Real-time URL building using multi-dimensional alias lookup.
 * 4. Strict Mode Proof: Optimized for PHP 8.2 and ONLY_FULL_GROUP_BY environments.
 *
 * @author Zoran Milićević <milicevic.zoran@gmail.com>
 * @co-author Google AI Assistant (Senior Architecture & Optimization)
 * @package OpenShop Framework
 * @version 2.7.5 (Landara Production Edition)
 * @license AGPL-3.0-or-later
 *
 * Copyright (c) 2024-2026 Zoran Milićević. All rights reserved.
 * Built with intelligence, precision, and the Virtuozo spirit.
 */

class MainMenu
{
    public $desktop = '';
    private $alias_map = array();
    private $cache_file;
    private $is_admin;

    public function __construct()
    {

         /*
        $lang = $_SESSION['selected_lang'] ?? 'en';
        $this->cache_file = ROOT . DS . 'cache' . DS . 'menu_main_' . $lang . '.cache';
        $this->is_admin = (defined('ADMINNOCIMPRES') || isset($_SESSION[SESION_USER_NAME]));

        if (!$this->is_admin && file_exists($this->cache_file)) {
            $cache_time = 86400; // 24h cache
            if ((time() - filemtime($this->cache_file)) < $cache_time) {
                $data = unserialize(file_get_contents($this->cache_file));
                $this->desktop = $data['desktop'];
                return;
            }

        */
       $this->generate();
           /*
        if (!$this->is_admin) {
            if (!is_dir(ROOT . DS . 'cache')) @mkdir(ROOT . DS . 'cache', 0755, true);
            file_put_contents($this->cache_file, serialize(array('desktop' => $this->desktop)), LOCK_EX);
        }
          */
    }

    private function generate()
    {
        $this->desktop = '<ul class="navbar-nav ms-auto mb-2 mb-lg-0 fw-semibold">';

        // 1. Alias mapiranje za munjevito sklapanje URL-ova
        $all_aliases = db::select_list("SELECT alias,gender,collection_id,group_id,subgroup_id,page_id,page_cat_id FROM alias WHERE product_id='0'");
        if (is_array($all_aliases)) {
            foreach ($all_aliases as $a) {
                if ($a['gender'] != '0')        $this->alias_map['gender'][$a['gender']] = $a['alias'];
                if ($a['collection_id'] != '0') $this->alias_map['coll'][$a['collection_id']] = $a['alias'];
                if ($a['group_id'] != '0')      $this->alias_map['group'][$a['group_id']] = $a['alias'];
                if ($a['subgroup_id'] != '0')   $this->alias_map['sub'][$a['subgroup_id']] = $a['alias'];
                if ($a['page_id'] != '0')       $this->alias_map['page'][$a['page_id']] = $a['alias'];
                if ($a['page_cat_id'] != '0')   $this->alias_map['pcat'][$a['page_cat_id']] = $a['alias'];
            }
        }

        $items = db::select_list("SELECT * FROM menus ORDER BY parent_id ASC, ordering ASC");
        $tree = array();
        if (is_array($items)) {
            foreach ($items as $it) $tree[$it['parent_id']][] = $it;
        }

        if (isset($tree[0])) {
            foreach ($tree[0] as $p) {
                $link = ($p['type'] == '1') ? SITE_ORG_URL : $this->buildUrl($p);

                if (!isset($tree[$p['id']])) {
                    // OBIČAN LINK (Početna, Kontakt...)
                    $this->desktop .= '<li class="nav-item"><a class="nav-link text-white px-3" href="'.$link.'">'._($p['title']).'</a></li>';
                } else {
                    $subs = $tree[$p['id']];
                    $is_mega = false;
                    foreach ($subs as $s) { if ($s['is_separator'] == "1") { $is_mega = true; break; } }

                    if ($is_mega) {
                        $this->renderMega($subs, $p, $link);
                    } else {
                        $this->renderNormal($subs, $p, $link);
                    }
                }
            }
        }
        $this->desktop .= '</ul>';
    }

    private function renderNormal($subs, $p, $main_link) {
        $this->desktop .= '<li class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="'.$main_link.'" data-bs-toggle="dropdown">'._($p['title']).'</a>
            <ul class="dropdown-menu dropdown-menu-dark shadow border-0 py-2 mt-2 font-14">';
        foreach ($subs as $s) {
            $this->desktop .= '<li><a class="dropdown-item py-2" href="'.$this->buildUrl($s).'">'._($s['title']).'</a></li>';
        }
        $this->desktop .= '</ul></li>';
    }
    /**
     * Renderuje MEGA MENI u potpunom skladu sa HTML-om iz dokumenta (Strana 3 i 4)
     */
    private function renderMega($subs, $p, $main_link) {
        $this->desktop .= '<li class="nav-item dropdown d-flex align-items-center position-static moj-mega-meni">
            <!-- Levi deo: Direktan link koji vodi na katalog proizvoda -->
            <a class="nav-link active pe-2 text-white" href="'.$main_link.'">'._($p['title']).'</a>

              <a class="nav-link dropdown-toggle dropdown-toggle-split ps-0 text-white" href="#" id="katalogDrop" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="visually-hidden">Toggle Dropdown</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-dark shadow border-0 w-100 p-4 mt-0 row d-none"
                aria-labelledby="katalogDrop"
                style="border-radius: 0 0 8px 8px; list-style: none; position: absolute; left: 0; right: 0; top: 100%; margin: 0; display: flex; flex-wrap: wrap;">';

        // Grupisanje stavki po separatorima
        $grps = array(); $cur = 'Ostalo';
        foreach ($subs as $s) {
            if ($s['is_separator'] == "1") { $cur = _($s['title']); }
            $l = $this->buildUrl($s);
            if($s['is_separator'] != "1") $grps[$cur][] = array('t'=>_($s['title']), 'l'=>$l);
        }

        // Generisanje kolona (Obuća, Odeća itd.)
        foreach ($grps as $header => $links) {
            // 🎯 POPRAVKA: Svaka glavna kolona mora biti <li class="col-md-4"> prema dokumentu
            $this->desktop .= '<li class="col-md-4 mb-3" style="list-style: none;">
                <span class="dropdown-item-text text-primary fw-bold mb-3 p-0 text-uppercase font-13 tracking-wider d-block">'.$header.'</span>
                <ul class="p-0 m-0 d-flex flex-wrap gap-2" style="list-style: none;">';
            foreach ($links as $link) {
                $this->desktop .= '<li style="width: 48%;"><a class="text-white-50 text-decoration-none hover-danger py-1 d-block small" href="'.$link['l'].'">'.$link['t'].'</a></li>';
            }
            $this->desktop .= '</ul></li>';
        }

        // 🎯 POPRAVKA: Treća kolona sa info tekstom i dugmetom (Strana 5)
        $this->desktop .= '<li class="col-md-4 mb-3 border-start border-secondary ps-4" style="list-style: none;">
            <span class="dropdown-item-text text-light fw-bold mb-1 p-0 d-block">'.SITE_NAME.' Sistem</span>
            <span class="dropdown-item-text text-muted small p-0 mb-3 d-block">
                Novi red sa stavkama bilo gde samo da se vidi i učita preko 1,000 artikala platforme.
            </span>
            <ul class="list-unstyled p-0 m-0" style="list-style: none;">
                <li>
                    <a href="'.SITE_ORG_URL.'katalog" class="btn btn-primary btn-sm w-100 fw-semibold py-2">
                        Pogledaj kompletan katalog
                    </a>
                </li>
            </ul>
        </li>';

        $this->desktop .= '</ul></li>';
    }


    private function buildUrl($p)
    {
        $path = array();
        if ($p['gender_id'] != '0')     $path[] = $this->alias_map['gender'][$p['gender_id']] ?? '';
        if ($p['collection_id'] != '0') $path[] = $this->alias_map['coll'][$p['collection_id']] ?? '';
        if ($p['group_id'] != '0')      $path[] = $this->alias_map['group'][$p['group_id']] ?? '';
        if ($p['subgroup_id'] != '0')   $path[] = $this->alias_map['sub'][$p['subgroup_id']] ?? '';
        if ($p['page_id'] != '0')       $path[] = $this->alias_map['page'][$p['page_id']] ?? '';
        if ($p['page_cat_id'] != '0')   $path[] = $this->alias_map['pcat'][$p['page_cat_id']] ?? '';

        return SITE_ORG_URL . implode('/', array_filter($path));
    }
}
